#!/usr/bin/env python3
"""Propose an edit from a word-level transcript: trim silences, drop failed takes.

Reads transcript.json (from transcribe.py) and writes cuts.json:

{
  "source": "raw.mp4",
  "segments": [
    {"id": 1, "start": 0.0, "end": 4.2, "text": "...", "keep": true, "note": ""},
    ...
  ]
}

Segments are split wherever the gap between words exceeds --silence-threshold;
the gap itself is trimmed by tightening boundaries (plus a small padding so words
don't sound clipped). Consecutive segments whose text is highly similar are treated
as retakes of the same line: every take except the last is marked keep=false.
"""
import argparse
import json
import re
import sys
from difflib import SequenceMatcher
from pathlib import Path

PAD = 0.08  # seconds of breathing room kept on each side of a segment


def normalize(text: str) -> str:
    return re.sub(r"[^a-z0-9 ]", "", text.lower()).strip()


def split_segments(words, silence_threshold: float):
    segments, current = [], []
    for w in words:
        if current and w["start"] - current[-1]["end"] > silence_threshold:
            segments.append(current)
            current = []
        current.append(w)
    if current:
        segments.append(current)
    return segments


def is_retake(a: str, b: str) -> bool:
    """True when b restarts the same line as a (a is the abandoned take)."""
    na, nb = normalize(a), normalize(b)
    if not na or not nb:
        return False
    # A short abandoned take is usually a prefix of the redo; also catch full
    # near-duplicate re-records.
    if len(na) <= len(nb) and nb.startswith(na[: max(len(na) - 3, 4)]):
        return True
    return SequenceMatcher(None, na, nb).ratio() > 0.75


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("transcript", type=Path)
    ap.add_argument("-o", "--output", type=Path, default=Path("cuts.json"))
    ap.add_argument("--silence-threshold", type=float, default=0.6,
                    help="split + trim gaps longer than this many seconds (default 0.6)")
    ap.add_argument("--min-segment", type=float, default=0.3,
                    help="drop segments shorter than this many seconds (default 0.3)")
    args = ap.parse_args()

    data = json.loads(args.transcript.read_text())
    words = data.get("words", [])
    if not words:
        print("error: transcript has no words", file=sys.stderr)
        return 1

    duration = data.get("duration")
    raw_segments = split_segments(words, args.silence_threshold)

    segments = []
    for i, seg_words in enumerate(raw_segments, start=1):
        start = max(0.0, seg_words[0]["start"] - PAD)
        end = seg_words[-1]["end"] + PAD
        if duration:
            end = min(end, duration)
        text = " ".join(w["word"] for w in seg_words)
        keep = (end - start) >= args.min_segment
        segments.append({
            "id": i,
            "start": round(start, 3),
            "end": round(end, 3),
            "text": text,
            "keep": keep,
            "note": "" if keep else "micro-fragment",
        })

    # Failed-take detection: mark earlier takes of a restarted line keep=false.
    retakes = 0
    for i in range(len(segments) - 1):
        cur, nxt = segments[i], segments[i + 1]
        if cur["keep"] and is_retake(cur["text"], nxt["text"]):
            cur["keep"] = False
            cur["note"] = "failed take (redone in next segment)"
            retakes += 1

    args.output.write_text(json.dumps(
        {"source": data.get("source", ""), "segments": segments}, indent=2))

    kept = [s for s in segments if s["keep"]]
    kept_dur = sum(s["end"] - s["start"] for s in kept)
    print(f"{len(segments)} segments -> {len(kept)} kept "
          f"({retakes} failed takes dropped), ~{kept_dur:.1f}s of runtime "
          f"-> {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
