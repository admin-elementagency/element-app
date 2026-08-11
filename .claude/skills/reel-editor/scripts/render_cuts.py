#!/usr/bin/env python3
"""Render the final video from cuts.json.

Extracts every keep=true segment in array order (array order = play order, so a
repositioned hook renders first) and concatenates them with re-encoding for
frame-accurate cuts.

  python render_cuts.py raw.mp4 cuts.json -o final.mp4 [--vertical] [--crf 18] [--dry-run]
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

VERTICAL_FILTER = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("video", type=Path)
    ap.add_argument("cuts", type=Path)
    ap.add_argument("-o", "--output", type=Path, default=Path("final.mp4"))
    ap.add_argument("--vertical", action="store_true",
                    help="crop/scale to 9:16 1080x1920 for reels")
    ap.add_argument("--crf", type=int, default=20, help="x264 quality (default 20)")
    ap.add_argument("--dry-run", action="store_true",
                    help="print the planned cut list and exit without rendering")
    args = ap.parse_args()

    segments = [s for s in json.loads(args.cuts.read_text())["segments"] if s["keep"]]
    if not segments:
        print("error: no keep=true segments in cuts.json", file=sys.stderr)
        return 1

    total = sum(s["end"] - s["start"] for s in segments)
    print(f"rendering {len(segments)} segments, ~{total:.1f}s total")
    for s in segments:
        preview = s["text"][:60] + ("..." if len(s["text"]) > 60 else "")
        print(f"  [{s['id']:>3}] {s['start']:>7.2f}-{s['end']:>7.2f}  {preview}")
    if args.dry_run:
        return 0

    with tempfile.TemporaryDirectory() as td:
        tdir = Path(td)
        parts = []
        for i, s in enumerate(segments):
            part = tdir / f"part{i:04d}.mp4"
            cmd = ["ffmpeg", "-y", "-ss", str(s["start"]), "-to", str(s["end"]),
                   "-i", str(args.video)]
            if args.vertical:
                cmd += ["-vf", VERTICAL_FILTER]
            cmd += ["-c:v", "libx264", "-crf", str(args.crf), "-preset", "fast",
                    "-c:a", "aac", "-b:a", "192k",
                    "-video_track_timescale", "90000", str(part)]
            subprocess.run(cmd, check=True, capture_output=True)
            parts.append(part)

        concat_list = tdir / "concat.txt"
        concat_list.write_text("".join(f"file '{p}'\n" for p in parts))
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-c", "copy", str(args.output)],
            check=True, capture_output=True)

    print(f"done -> {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
