#!/usr/bin/env python3
"""Transcribe a video/audio file with Whisper, emitting word-level timestamps.

Auto-detects faster-whisper (preferred) or openai-whisper. Output JSON:

{
  "source": "raw.mp4",
  "duration": 93.4,
  "words": [{"word": "hey", "start": 0.12, "end": 0.31}, ...]
}
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path


def extract_audio(video: Path, wav: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000",
         "-c:a", "pcm_s16le", str(wav)],
        check=True, capture_output=True,
    )


def probe_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(out.stdout.strip())


def transcribe_faster_whisper(wav: Path, model_name: str):
    from faster_whisper import WhisperModel

    model = WhisperModel(model_name, compute_type="auto")
    segments, _info = model.transcribe(str(wav), word_timestamps=True)
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"word": w.word.strip(), "start": round(w.start, 3),
                          "end": round(w.end, 3)})
    return words


def transcribe_openai_whisper(wav: Path, model_name: str):
    import whisper

    model = whisper.load_model(model_name)
    result = model.transcribe(str(wav), word_timestamps=True)
    words = []
    for seg in result.get("segments", []):
        for w in seg.get("words", []):
            words.append({"word": w["word"].strip(), "start": round(w["start"], 3),
                          "end": round(w["end"], 3)})
    return words


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("input", type=Path, help="video or audio file")
    ap.add_argument("-o", "--output", type=Path, default=Path("transcript.json"))
    ap.add_argument("--model", default="base",
                    help="whisper model size: tiny/base/small/medium/large (default: base)")
    args = ap.parse_args()

    if not args.input.exists():
        print(f"error: {args.input} not found", file=sys.stderr)
        return 1

    wav = args.output.with_suffix(".tmp.wav")
    try:
        extract_audio(args.input, wav)
        try:
            words = transcribe_faster_whisper(wav, args.model)
            backend = "faster-whisper"
        except ImportError:
            try:
                words = transcribe_openai_whisper(wav, args.model)
                backend = "openai-whisper"
            except ImportError:
                print("error: install a whisper backend first:\n"
                      "  pip install faster-whisper   (preferred)\n"
                      "  pip install openai-whisper", file=sys.stderr)
                return 1
        duration = probe_duration(args.input)
    finally:
        wav.unlink(missing_ok=True)

    args.output.write_text(json.dumps(
        {"source": str(args.input), "duration": round(duration, 3), "words": words},
        indent=2))
    print(f"{len(words)} words ({backend}, model={args.model}) -> {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
