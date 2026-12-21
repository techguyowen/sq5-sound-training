import asyncio
import json
import random
import subprocess
import sys
import time
from pathlib import Path
import edge_tts

VOICE = "en-US-AndrewMultilingualNeural"
VOICE_LABEL = "Andrew (Neural)"
PAUSE_SEC = 0.45
CONCURRENCY = 3
MAX_ATTEMPTS = 8
BITRATE = "32k"
SAMPLE_RATE = 24000

ROOT = Path(__file__).resolve().parent.parent
SCRIPTS_PATH = ROOT / "scripts" / ".tts-scripts" / "lessons.json"
CACHE_DIR = ROOT / "scripts" / ".tts-cache"
OUT_DIR = ROOT / "public" / "audio" / "lessons"
MANIFEST_PATH = OUT_DIR / "manifest.json"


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


def ensure_silence_file(path: Path) -> None:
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
            str(PAUSE_SEC),
            "-c:a",
            "libmp3lame",
            "-b:a",
            "48k",
            str(path),
        ],
        capture_output=True,
        check=True,
    )


async def synth_segment(sem: asyncio.Semaphore, text: str, out_path: Path) -> bool:
    if out_path.exists() and out_path.stat().st_size > 512:
        return True
    async with sem:
        last_err = None
        for attempt in range(1, MAX_ATTEMPTS + 1):
            try:
                tmp_path = out_path.with_suffix(".tmp.mp3")
                if tmp_path.exists():
                    tmp_path.unlink(missing_ok=True)
                communicate = edge_tts.Communicate(text=text, voice=VOICE, rate="+0%")
                await communicate.save(str(tmp_path))
                if tmp_path.stat().st_size < 512:
                    raise RuntimeError("Generated audio file too small")
                tmp_path.replace(out_path)
                print(f"  + {out_path.name} ({out_path.stat().st_size//1024} KB)", flush=True)
                await asyncio.sleep(random.uniform(0.3, 0.9))
                return True
            except Exception as err:
                last_err = err
                delay = min(30.0, 2.0 * (1.6 ** (attempt - 1))) + random.uniform(0.5, 2.0)
                print(f"  ! retry {attempt}/{MAX_ATTEMPTS} {out_path.name} in {delay:.1f}s ({type(err).__name__})", flush=True)
                await asyncio.sleep(delay)
        print(f"  X FAILED {out_path.name}: {last_err}", flush=True)
        return False


def stitch_lesson(lesson: dict, seg_paths: list[Path], silence_path: Path, out_mp3: Path) -> dict:
    chapters = []
    elapsed = 0.0
    concat_lines = []

    for idx, (seg, seg_path) in enumerate(zip(lesson["segments"], seg_paths)):
        chapters.append(
            {
                "label": seg["label"],
                "shortLabel": seg.get("shortLabel", seg["label"]),
                "startSec": round(elapsed, 2),
            }
        )
        dur = probe_duration(seg_path)
        concat_lines.append(f"file '{seg_path.resolve()}'")
        elapsed += dur
        if idx < len(seg_paths) - 1:
            concat_lines.append(f"file '{silence_path.resolve()}'")
            elapsed += PAUSE_SEC

    list_file = CACHE_DIR / f"{lesson['id']}.concat.txt"
    list_file.write_text("\n".join(concat_lines) + "\n")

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

    final_dur = probe_duration(out_mp3)
    return {
        "file": f"/audio/lessons/{lesson['id']}.mp3",
        "durationSec": round(final_dur, 2),
        "bytes": out_mp3.stat().st_size,
        "chapters": chapters,
    }


async def main() -> None:
    only_ids = set(sys.argv[1:])
    lessons = json.loads(SCRIPTS_PATH.read_text())
    if only_ids:
        lessons = [l for l in lessons if l["id"] in only_ids]
        if not lessons:
            print("No matching lessons found for:", only_ids)
            sys.exit(1)

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    silence_path = CACHE_DIR / "_pause.mp3"
    ensure_silence_file(silence_path)

    sem = asyncio.Semaphore(CONCURRENCY)
    t0 = time.time()

    existing_manifest = {}
    if MANIFEST_PATH.exists():
        try:
            existing_manifest = json.loads(MANIFEST_PATH.read_text()).get("lessons", {})
        except Exception:
            existing_manifest = {}

    def save_manifest() -> None:
        manifest = {
            "voice": VOICE,
            "voiceLabel": VOICE_LABEL,
            "bitrate": BITRATE,
            "sampleRate": SAMPLE_RATE,
            "lessons": existing_manifest,
        }
        MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n")

    print(f"Synthesizing {len(lessons)} lessons (CONCURRENCY={CONCURRENCY}, cached segments reused) with {VOICE}...", flush=True)
    failed_lessons = []
    completed_count = 0
    total_bytes = 0
    total_sec = 0.0

    for lesson in lessons:
        seg_paths = [
            CACHE_DIR / f"{lesson['id']}__seg{idx:02d}.mp3"
            for idx in range(len(lesson["segments"]))
        ]
        results = await asyncio.gather(
            *[synth_segment(sem, seg["text"], sp) for seg, sp in zip(lesson["segments"], seg_paths)]
        )
        if not all(results):
            failed_lessons.append(lesson["id"])
            print(f"  SKIP {lesson['id']} (incomplete segments)", flush=True)
            continue

        out_mp3 = OUT_DIR / f"{lesson['id']}.mp3"
        entry = stitch_lesson(lesson, seg_paths, silence_path, out_mp3)
        existing_manifest[lesson["id"]] = entry
        save_manifest()
        completed_count += 1
        total_bytes += entry["bytes"]
        total_sec += entry["durationSec"]
        print(
            f"  OK [{completed_count}/{len(lessons)}] {lesson['id']:32s} {entry['durationSec']:6.1f}s  {entry['bytes']/1e6:4.2f} MB",
            flush=True,
        )

    dt = time.time() - t0
    print(
        f"Done in {dt:.1f}s: {completed_count}/{len(lessons)} lessons, {total_sec/60:.1f} min, {total_bytes/1e6:.1f} MB, failed={failed_lessons}",
        flush=True,
    )
    if failed_lessons:
        sys.exit(2)


if __name__ == "__main__":
    asyncio.run(main())
