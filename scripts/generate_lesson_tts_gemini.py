import base64
import json
import os
import random
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

MODEL = os.environ.get("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
VOICE = os.environ.get("GEMINI_TTS_VOICE", "Charon")
VOICE_LABEL = os.environ.get("GEMINI_TTS_LABEL", f"{VOICE} (Gemini 3.8 TTS)")
STYLE = (
    "Warm, calm, clear, and encouraging church audio instructor teaching volunteers "
    "step by step at a natural, unhurried pace. Pause briefly between sections."
)
ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions"
MIN_INTERVAL_SEC = float(os.environ.get("GEMINI_MIN_INTERVAL_SEC", "21.0"))
MAX_WHOLE_CHARS = int(os.environ.get("GEMINI_MAX_CHARS", "9000"))
MAX_ATTEMPTS = 8
BITRATE = "40k"
SAMPLE_RATE = 24000
PAUSE_SEC = 0.45

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_PATH = ROOT / "scripts" / ".tts-scripts" / "lessons.json"
CACHE_DIR = ROOT / "scripts" / ".tts-cache-gemini"
OUT_DIR = ROOT / "public" / "audio" / "lessons"
MANIFEST_PATH = OUT_DIR / "manifest.json"

_last_request_start = 0.0


def pace_request() -> None:
    global _last_request_start
    now = time.monotonic()
    wait = MIN_INTERVAL_SEC - (now - _last_request_start)
    if wait > 0:
        time.sleep(wait)
    _last_request_start = time.monotonic()


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


def detect_pauses(wav_path: Path) -> list[float]:
    res = subprocess.run(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(wav_path),
            "-af",
            "silencedetect=noise=-35dB:d=0.35",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    )
    pauses: list[float] = []
    start = None
    for line in res.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        if m_start:
            start = float(m_start.group(1))
        m_end = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m_end and start is not None:
            end = float(m_end.group(1))
            pauses.append((start + end) / 2.0)
            start = None
    return pauses


def ensure_silence_wav(path: Path, duration: float = PAUSE_SEC) -> None:
    if path.exists() and path.stat().st_size > 0:
        return
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r={SAMPLE_RATE}:cl=mono",
            "-t",
            str(duration),
            "-c:a",
            "pcm_s16le",
            str(path),
        ],
        capture_output=True,
        check=True,
    )


def extract_audio_b64(payload: dict) -> str:
    if isinstance(payload.get("output_audio"), dict) and payload["output_audio"].get("data"):
        return payload["output_audio"]["data"]
    candidates = []
    for step in payload.get("steps", []):
        if step.get("type") == "model_output":
            for item in step.get("content", []):
                if item.get("type") == "audio" and item.get("data"):
                    candidates.append(item["data"])
    if candidates:
        return candidates[-1]
    raise RuntimeError(f"No audio block found in response keys={list(payload.keys())}")


def synth_text(api_key: str, text: str, out_wav: Path) -> bool:
    if out_wav.exists() and out_wav.stat().st_size > 4096:
        return True

    use_metadata = not (MODEL.startswith("gemini-3.1") or MODEL.startswith("gemini-2.5"))
    content_item: dict = {"type": "text", "text": text}
    if use_metadata:
        content_item["annotations"] = [{"type": "speech_metadata", "style": STYLE}]
    resp_fmt = (
        {"type": "audio"}
        if not use_metadata
        else {"type": "audio", "mime_type": "audio/wav", "sample_rate": SAMPLE_RATE}
    )
    body = json.dumps(
        {
            "model": MODEL,
            "input": [{"type": "user_input", "content": [content_item]}],
            "response_format": resp_fmt,
            "generation_config": {"speech_config": [{"voice": VOICE}]},
        }
    ).encode("utf-8")

    last_err = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        pace_request()
        try:
            req = urllib.request.Request(
                ENDPOINT,
                data=body,
                headers={
                    "x-goog-api-key": api_key,
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=300) as resp:
                raw = json.loads(resp.read().decode("utf-8"))
            audio_bytes = base64.b64decode(extract_audio_b64(raw))
            if len(audio_bytes) < 4096:
                raise RuntimeError(f"Returned audio too small ({len(audio_bytes)} bytes)")
            tmp_wav = out_wav.with_suffix(".tmp.wav")
            if audio_bytes[:4] == b"RIFF":
                tmp_wav.write_bytes(audio_bytes)
            else:
                with wave.open(str(tmp_wav), "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(SAMPLE_RATE)
                    wf.writeframes(audio_bytes)
            tmp_wav.replace(out_wav)
            print(f"  + {out_wav.name} ({len(audio_bytes)//1024} KB)", flush=True)
            return True
        except urllib.error.HTTPError as err:
            err_body = err.read().decode("utf-8", errors="replace").replace(api_key, "[REDACTED]")
            last_err = f"HTTP {err.code}: {err_body[:260]}"
            if err.code in (400, 401, 403, 404):
                print(f"  X FATAL {out_wav.name}: {last_err}", flush=True)
                return False
            if err.code == 429 and ("per day" in err_body.lower() or "rpd" in err_body.lower()):
                print(f"  X DAILY QUOTA HIT on {out_wav.name}: {last_err}", flush=True)
                raise SystemExit(42)
            m_wait = re.search(r"retry in ([0-9.]+)s", err_body, re.I)
            wait_s = float(m_wait.group(1)) + 2.0 if m_wait else min(65.0, 22.0 * attempt)
            print(f"  ! retry {attempt}/{MAX_ATTEMPTS} {out_wav.name} in {wait_s:.1f}s ({last_err[:110]})", flush=True)
            time.sleep(wait_s)
        except Exception as err:
            last_err = str(err).replace(api_key, "[REDACTED]")
            wait_s = min(45.0, 4.0 * attempt) + random.uniform(0.5, 1.5)
            print(f"  ! retry {attempt}/{MAX_ATTEMPTS} {out_wav.name} in {wait_s:.1f}s ({last_err[:110]})", flush=True)
            time.sleep(wait_s)

    print(f"  X FAILED {out_wav.name}: {last_err}", flush=True)
    return False


def estimate_chapters_in_wav(segs: list[dict], wav_path: Path, offset_sec: float) -> list[dict]:
    total_dur = probe_duration(wav_path)
    pauses = detect_pauses(wav_path)
    counts = [max(1, len(s["text"])) for s in segs]
    total_chars = sum(counts)

    chapters = []
    cum_chars = 0
    prev_sec = 0.0
    for idx, seg in enumerate(segs):
        if idx == 0:
            start_sec = 0.0
        else:
            est = total_dur * (cum_chars / total_chars)
            window = max(12.0, total_dur * 0.12)
            candidates = [p for p in pauses if abs(p - est) <= window and p > prev_sec + 3.0]
            start_sec = min(candidates, key=lambda p: abs(p - est)) if candidates else est
        chapters.append(
            {
                "label": seg["label"],
                "shortLabel": seg.get("shortLabel", seg["label"]),
                "startSec": round(offset_sec + start_sec, 2),
            }
        )
        prev_sec = start_sec
        cum_chars += counts[idx]
    return chapters


def encode_mp3(wav_inputs: list[Path], silence_wav: Path, out_mp3: Path, list_file: Path) -> float:
    lines = []
    for idx, wp in enumerate(wav_inputs):
        lines.append(f"file '{wp.resolve()}'")
        if idx < len(wav_inputs) - 1:
            lines.append(f"file '{silence_wav.resolve()}'")
    list_file.write_text("\n".join(lines) + "\n")

    tmp_out = out_mp3.with_suffix(".tmp.mp3")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(list_file),
            "-ar",
            str(SAMPLE_RATE),
            "-ac",
            "1",
            "-c:a",
            "libmp3lame",
            "-b:a",
            BITRATE,
            "-write_xing",
            "1",
            str(tmp_out),
        ],
        capture_output=True,
        check=True,
    )
    tmp_out.replace(out_mp3)
    return probe_duration(out_mp3)


def group_segments_into_requests(segs: list[dict]) -> list[list[dict]]:
    groups: list[list[dict]] = []
    cur: list[dict] = []
    cur_len = 0
    for seg in segs:
        seg_len = len(seg["text"])
        if cur and cur_len + seg_len + 2 > MAX_WHOLE_CHARS:
            groups.append(cur)
            cur = [seg]
            cur_len = seg_len
        else:
            cur.append(seg)
            cur_len += seg_len + 2
    if cur:
        groups.append(cur)
    return groups


def main() -> None:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("Error: GEMINI_API_KEY environment variable is not set.", file=sys.stderr)
        sys.exit(1)

    only_ids = set(sys.argv[1:])
    lessons = json.loads(SCRIPTS_PATH.read_text())
    if only_ids:
        lessons = [l for l in lessons if l["id"] in only_ids]

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    silence_wav = CACHE_DIR / "_pause.wav"
    ensure_silence_wav(silence_wav, PAUSE_SEC)

    existing_manifest: dict = {}
    if MANIFEST_PATH.exists():
        try:
            old = json.loads(MANIFEST_PATH.read_text())
            existing_manifest = old.get("lessons", {})
        except Exception:
            existing_manifest = {}

    def save_manifest() -> None:
        manifest = {
            "voice": f"gemini-3.8-tts/{VOICE}",
            "voiceLabel": f"{VOICE} (Gemini 3.8 TTS)",
            "bitrate": BITRATE,
            "sampleRate": SAMPLE_RATE,
            "lessons": existing_manifest,
        }
        MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n")

    todo = [l for l in lessons if l["id"] not in existing_manifest or only_ids]
    print(
        f"Gemini TTS: {len(existing_manifest)} already complete, {len(todo)} remaining (min_interval={MIN_INTERVAL_SEC}s, voice={VOICE}).",
        flush=True,
    )

    t0 = time.time()
    failed = []
    done_count = len(existing_manifest)

    for lesson in todo:
        lid = lesson["id"]
        groups = group_segments_into_requests(lesson["segments"])
        wav_paths: list[Path] = []
        ok = True
        quota_hit = False
        for g_idx, grp in enumerate(groups):
            wp = CACHE_DIR / f"{lid}__grp{g_idx:02d}.wav"
            wav_paths.append(wp)
            text = "\n\n".join(s["text"] for s in grp)
            try:
                if not synth_text(api_key, text, wp):
                    ok = False
                    break
            except SystemExit:
                ok = False
                quota_hit = True
                break
        if quota_hit:
            failed.append(lid)
            print(f"  STOPPING (daily quota exhausted) at {lid}", flush=True)
            break
        if not ok:
            failed.append(lid)
            print(f"  SKIP {lid}", flush=True)
            continue

        chapters = []
        offset = 0.0
        for g_idx, (grp, wp) in enumerate(zip(groups, wav_paths)):
            chapters.extend(estimate_chapters_in_wav(grp, wp, offset))
            offset += probe_duration(wp)
            if g_idx < len(groups) - 1:
                offset += PAUSE_SEC

        out_mp3 = OUT_DIR / f"{lid}.mp3"
        final_dur = encode_mp3(wav_paths, silence_wav, out_mp3, CACHE_DIR / f"{lid}.grp.concat.txt")
        existing_manifest[lid] = {
            "file": f"audio/lessons/{lid}.mp3",
            "durationSec": round(final_dur, 2),
            "bytes": out_mp3.stat().st_size,
            "chapters": chapters,
        }
        save_manifest()
        done_count += 1
        print(
            f"  OK [{done_count}/29] {lid:32s} {final_dur:6.1f}s  {out_mp3.stat().st_size/1e6:4.2f} MB  ({len(groups)} req)",
            flush=True,
        )

    dt = time.time() - t0
    total_bytes = sum(v["bytes"] for v in existing_manifest.values())
    total_min = sum(v["durationSec"] for v in existing_manifest.values()) / 60.0
    print(
        f"Summary ({dt:.1f}s): {len(existing_manifest)}/29 lessons ready, {total_min:.1f} min, {total_bytes/1e6:.1f} MB, failed={failed}",
        flush=True,
    )
    if failed:
        sys.exit(2)


if __name__ == "__main__":
    main()
