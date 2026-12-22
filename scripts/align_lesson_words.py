#!/usr/bin/env python3
"""Align lesson display tokens against narration MP3s using faster-whisper."""

from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path.cwd()
DISPLAY_BLOCKS_PATH = ROOT / "scripts" / ".tts-scripts" / "display-blocks.json"
MANIFEST_PATH = ROOT / "public" / "audio" / "lessons" / "manifest.json"
TIMINGS_DIR = ROOT / "public" / "audio" / "lessons" / "timings"
PUBLIC_DIR = ROOT / "public"

DIGIT_WORDS = {
    "0": "zero",
    "1": "one",
    "2": "two",
    "3": "three",
    "4": "four",
    "5": "five",
    "6": "six",
    "7": "seven",
    "8": "eight",
    "9": "nine",
    "10": "ten",
    "11": "eleven",
    "12": "twelve",
}

TOKEN_EXPANSIONS = {
    "sq5": ["sq", "five"],
    "sq6": ["sq", "six"],
    "sq7": ["sq", "seven"],
    "khz": ["kilohertz"],
    "hz": ["hertz"],
    "ms": ["milliseconds"],
    "db": ["db"],
    "lr": ["l", "r"],
    "io": ["i", "o"],
    "xlr": ["x", "l", "r"],
    "trs": ["t", "r", "s"],
    "dca": ["d", "c", "a"],
    "dcas": ["d", "c", "as"],
    "pafl": ["p", "a", "f", "l"],
    "amm": ["a", "m", "m"],
    "obs": ["o", "b", "s"],
    "daw": ["d", "a", "w"],
    "rta": ["r", "t", "a"],
    "spl": ["s", "p", "l"],
    "wdm": ["w", "d", "m"],
    "xcvi": ["x", "c", "v", "i"],
    "fpga": ["f", "p", "g", "a"],
}

NUM_UNIT_RE = re.compile(r"^(\d+)(khz|hz|ms|db)$")
SQ_RE = re.compile(r"^sq(\d+)$")
NON_ALNUM_RE = re.compile(r"[^a-z0-9]+")
APOSTROPHE_RE = re.compile(r"['’‘]")


def canonicalize_piece(word: str) -> list[str]:
    if not word:
        return []
    if word in DIGIT_WORDS:
        return [DIGIT_WORDS[word]]
    if word in TOKEN_EXPANSIONS:
        return list(TOKEN_EXPANSIONS[word])
    m_sq = SQ_RE.match(word)
    if m_sq:
        num = m_sq.group(1)
        return ["sq", DIGIT_WORDS.get(num, num)]
    m_unit = NUM_UNIT_RE.match(word)
    if m_unit:
        num, unit = m_unit.group(1), m_unit.group(2)
        num_tok = DIGIT_WORDS.get(num, num)
        return [num_tok] + TOKEN_EXPANSIONS[unit]
    return [word]


def canonicalize_text(text: str) -> list[str]:
    cleaned = APOSTROPHE_RE.sub("", text).lower()
    raw_parts = [p for p in NON_ALNUM_RE.split(cleaned) if p]
    out: list[str] = []
    for part in raw_parts:
        out.extend(canonicalize_piece(part))
    return out


def decode_mp3(mp3_path: Path) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-nostdin",
        "-threads",
        "0",
        "-i",
        str(mp3_path),
        "-f",
        "f32le",
        "-ac",
        "1",
        "-ar",
        "16000",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=False)
    if proc.returncode != 0:
        err = proc.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"ffmpeg failed for {mp3_path}: {err}")
    return np.frombuffer(proc.stdout, dtype=np.float32)


def align_lesson(
    model: WhisperModel,
    lesson_blocks: list[dict],
    mp3_path: Path,
    duration_sec: float,
) -> tuple[dict[str, list[list[float]]], float, int, int]:
    audio = decode_mp3(mp3_path)
    segments, _info = model.transcribe(
        audio,
        language="en",
        word_timestamps=True,
        vad_filter=False,
        beam_size=1,
    )

    whisper_canon: list[str] = []
    whisper_times: list[tuple[float, float]] = []
    for seg in segments:
        if not seg.words:
            continue
        for w in seg.words:
            parts = canonicalize_text(w.word)
            if not parts:
                continue
            ws = max(0.0, min(duration_sec, float(w.start)))
            we = max(ws, min(duration_sec, float(w.end)))
            count = len(parts)
            span = we - ws
            for k, part in enumerate(parts):
                sub_s = ws + span * (k / count)
                sub_e = ws + span * ((k + 1) / count)
                whisper_canon.append(part)
                whisper_times.append((sub_s, sub_e))

    expected_canon: list[str] = []
    expected_owners: list[tuple[str, int] | None] = []
    for block in lesson_blocks:
        block_id = block["id"]
        prefix = block.get("prefixSpeech")
        if prefix:
            for p_tok in canonicalize_text(prefix):
                expected_canon.append(p_tok)
                expected_owners.append(None)
        for tok_idx, tok in enumerate(block["tokens"]):
            subtoks: list[str] = []
            for mt in tok.get("matchTokens", []):
                subtoks.extend(canonicalize_text(mt))
            for st in subtoks:
                expected_canon.append(st)
                expected_owners.append((block_id, tok_idx))

    n_exp = len(expected_canon)
    anchors: list[tuple[float, float] | None] = [None] * n_exp
    matched_count = 0

    if n_exp > 0 and whisper_canon:
        matcher = difflib.SequenceMatcher(None, expected_canon, whisper_canon, autojunk=False)
        for i, j, size in matcher.get_matching_blocks():
            if size == 0:
                continue
            for k in range(size):
                anchors[i + k] = whisper_times[j + k]
                matched_count += 1

    # Enforce non-decreasing times across matched anchors
    last_end = 0.0
    for idx in range(n_exp):
        a = anchors[idx]
        if a is not None:
            s, e = a
            s = max(last_end, min(duration_sec, s))
            e = max(s, min(duration_sec, e))
            anchors[idx] = (s, e)
            last_end = e

    # Linearly interpolate unmatched expected subtokens
    resolved: list[tuple[float, float]] = [(0.0, 0.0)] * n_exp
    if n_exp > 0:
        matched_indices = [idx for idx, a in enumerate(anchors) if a is not None]
        if not matched_indices:
            for idx in range(n_exp):
                s = duration_sec * (idx / n_exp)
                e = duration_sec * ((idx + 1) / n_exp)
                resolved[idx] = (s, e)
        else:
            for idx in matched_indices:
                resolved[idx] = anchors[idx]  # type: ignore[assignment]

            # Leading unmatched
            first_m = matched_indices[0]
            if first_m > 0:
                t0 = 0.0
                t1 = resolved[first_m][0]
                span = max(0.0, t1 - t0)
                for k in range(first_m):
                    resolved[k] = (t0 + span * (k / first_m), t0 + span * ((k + 1) / first_m))

            # Interior unmatched runs
            for pos in range(len(matched_indices) - 1):
                left = matched_indices[pos]
                right = matched_indices[pos + 1]
                gap = right - left - 1
                if gap <= 0:
                    continue
                t0 = resolved[left][1]
                t1 = max(t0, resolved[right][0])
                span = t1 - t0
                for k in range(gap):
                    resolved[left + 1 + k] = (
                        t0 + span * (k / gap),
                        t0 + span * ((k + 1) / gap),
                    )

            # Trailing unmatched
            last_m = matched_indices[-1]
            tail = n_exp - 1 - last_m
            if tail > 0:
                t0 = resolved[last_m][1]
                t1 = max(t0, duration_sec)
                span = t1 - t0
                for k in range(tail):
                    resolved[last_m + 1 + k] = (
                        t0 + span * (k / tail),
                        t0 + span * ((k + 1) / tail),
                    )

    # Aggregate subtoken times back to (block_id, token_idx)
    agg: dict[tuple[str, int], list[float]] = {}
    for idx, owner in enumerate(expected_owners):
        if owner is None:
            continue
        s, e = resolved[idx]
        if owner not in agg:
            agg[owner] = [s, e]
        else:
            agg[owner][1] = e

    # Emit ordered blocks with monotonic non-decreasing [startSec, endSec]
    blocks_out: dict[str, list[list[float]]] = {}
    cursor = 0.0
    total_display_tokens = 0
    for block in lesson_blocks:
        block_id = block["id"]
        token_times: list[list[float]] = []
        for tok_idx in range(len(block["tokens"])):
            total_display_tokens += 1
            span = agg.get((block_id, tok_idx))
            if span is None:
                t = round(min(duration_sec, max(0.0, cursor)), 2)
                token_times.append([t, t])
            else:
                s = round(max(cursor, min(duration_sec, max(0.0, span[0]))), 2)
                e = round(max(s, min(duration_sec, max(0.0, span[1]))), 2)
                token_times.append([s, e])
                cursor = e
        blocks_out[block_id] = token_times

    match_ratio = (matched_count / n_exp) if n_exp > 0 else 0.0
    return blocks_out, match_ratio, total_display_tokens, len(whisper_canon)


def main() -> int:
    parser = argparse.ArgumentParser(description="Align lesson MP3s to display blocks using faster-whisper.")
    parser.add_argument("lesson_ids", nargs="*", help="Optional specific lesson IDs to align.")
    parser.add_argument("--force", action="store_true", help="Re-align even if output duration matches manifest.")
    args = parser.parse_args()

    if not DISPLAY_BLOCKS_PATH.exists():
        print(f"Missing {DISPLAY_BLOCKS_PATH}. Run node scripts/export-display-blocks.mjs first.", file=sys.stderr)
        return 1
    if not MANIFEST_PATH.exists():
        print(f"Missing {MANIFEST_PATH}.", file=sys.stderr)
        return 1

    display_lessons = json.loads(DISPLAY_BLOCKS_PATH.read_text(encoding="utf-8"))
    blocks_by_id = {entry["id"]: entry["blocks"] for entry in display_lessons}
    manifest = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    manifest_lessons: dict[str, dict] = manifest.get("lessons", {})

    if args.lesson_ids:
        target_ids = [lid for lid in args.lesson_ids if lid in manifest_lessons]
        missing = [lid for lid in args.lesson_ids if lid not in manifest_lessons]
        if missing:
            print(f"Warning: not in manifest (skipped): {', '.join(missing)}", file=sys.stderr)
    else:
        target_ids = list(manifest_lessons.keys())

    TIMINGS_DIR.mkdir(parents=True, exist_ok=True)

    to_process: list[tuple[str, Path, float]] = []
    skipped = 0
    for lid in target_ids:
        entry = manifest_lessons[lid]
        mp3_path = PUBLIC_DIR / entry["file"]
        dur = float(entry["durationSec"])
        out_path = TIMINGS_DIR / f"{lid}.json"
        if not args.force and out_path.exists():
            try:
                existing = json.loads(out_path.read_text(encoding="utf-8"))
                if abs(float(existing.get("durationSec", -1.0)) - dur) <= 0.15:
                    print(f"SKIP {lid}: up-to-date (durationSec={dur:.2f}s)")
                    skipped += 1
                    continue
            except Exception:
                pass
        if lid not in blocks_by_id:
            print(f"Warning: {lid} not found in display-blocks.json (skipped)", file=sys.stderr)
            continue
        if not mp3_path.exists():
            print(f"Warning: MP3 missing for {lid}: {mp3_path} (skipped)", file=sys.stderr)
            continue
        to_process.append((lid, mp3_path, dur))

    if not to_process:
        print(f"Done. Aligned 0 lessons ({skipped} skipped).")
        return 0

    print(f"Loading WhisperModel tiny.en (cpu/int8) for {len(to_process)} lesson(s)...")
    t_load = time.perf_counter()
    model = WhisperModel("tiny.en", device="cpu", compute_type="int8")
    print(f"Model loaded in {time.perf_counter() - t_load:.2f}s")

    low_matches: list[tuple[str, float]] = []
    total_bytes = 0
    for lid, mp3_path, dur in to_process:
        t0 = time.perf_counter()
        blocks_out, match_ratio, display_words, whisper_words = align_lesson(
            model,
            blocks_by_id[lid],
            mp3_path,
            dur,
        )
        payload = {
            "lessonId": lid,
            "version": 1,
            "durationSec": round(dur, 2),
            "blocks": blocks_out,
        }
        out_path = TIMINGS_DIR / f"{lid}.json"
        raw_json = json.dumps(payload, separators=(",", ":"))
        out_path.write_text(raw_json, encoding="utf-8")
        elapsed = time.perf_counter() - t0
        n_bytes = len(raw_json.encode("utf-8"))
        total_bytes += n_bytes
        pct = match_ratio * 100.0
        if pct < 60.0:
            low_matches.append((lid, pct))
        print(
            f"ALIGN {lid}: dur={dur:.2f}s match={pct:.1f}% "
            f"words={display_words} (whisper={whisper_words}) "
            f"elapsed={elapsed:.2f}s bytes={n_bytes}"
        )

    print(
        f"Done. Aligned {len(to_process)} lesson(s), skipped {skipped}, "
        f"written={total_bytes} bytes."
    )
    if low_matches:
        print("LOW MATCH (<60%):", ", ".join(f"{lid} ({pct:.1f}%)" for lid, pct in low_matches))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
