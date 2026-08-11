---
name: reel-editor
description: >
  Turn raw talking-head footage into a polished, publish-ready reel: transcribe with
  Whisper at word-level precision, automatically cut silences and failed takes, refine
  the edit through a human-editable cuts.json, render the final video, and publish a
  preview for mobile review. Use this skill whenever the user wants to edit a reel,
  short, TikTok, or any talking-head video — including requests like "edit this
  footage", "cut the dead air", "remove my bad takes", "clean up this recording",
  "make a reel from this video", "yap editor", or when they drop a video file and ask
  to tighten it up. Trigger even if they don't say "reel" — any request to trim,
  tighten, or auto-edit spoken-word video belongs here.
---

# Reel Editor (yap-editor pipeline)

Convert raw talking-head footage into a tight, publishable reel. The pipeline is:

```
raw video ──▶ 1. transcribe ──▶ 2. generate cuts ──▶ 3. refine cuts.json ──▶ 4. render ──▶ 5. preview & approve
              (Whisper,          (drop silences +      (you + the user         (ffmpeg or      (send file /
               word timestamps)   failed takes)         edit the JSON)          Remotion)       publish preview)
```

The key idea: **the edit lives in `cuts.json`, not in a video editor.** Every editorial
decision — what stays, what goes, what order it plays in — is a line of JSON. That makes
the edit reviewable, diffable, and cheap to re-render.

## Prerequisites

- `ffmpeg` on PATH (required — transcoding and rendering).
- Python 3.9+ with one Whisper implementation: `pip install faster-whisper` (preferred,
  much faster) or `pip install openai-whisper`. The transcribe script auto-detects which
  is installed.
- Remotion is optional; only needed for burned-in animated captions (see
  `references/remotion-captions.md`).

## Step 1 — Transcribe

```bash
python scripts/transcribe.py <input-video> -o transcript.json
```

Produces `transcript.json` with word-level timestamps. Everything downstream depends on
timestamp accuracy, so if the audio is noisy or the speaker is fast, pass
`--model small` (or `medium`) rather than accepting bad output from the default `base`.

## Step 2 — Generate the first cut

```bash
python scripts/generate_cuts.py transcript.json -o cuts.json
```

This proposes an edit automatically:

- **Silences**: gaps between words longer than the threshold (default 0.6s) are trimmed
  out by tightening segment boundaries — the words stay, the dead air goes.
- **Failed takes**: when the speaker restarts a sentence ("So the thing about— So the
  thing about growth is..."), consecutive segments with highly similar text are detected
  and every take except the **last** one is marked `"keep": false`. People re-record
  until they nail it, so the last take is almost always the intended one.

Useful flags: `--silence-threshold 0.8` (looser pauses for a calmer pace),
`--min-segment 0.3` (drop micro-fragments).

## Step 3 — Refine the edit (the human/Claude pass)

`cuts.json` is the editing surface. Read it, show the user a compact summary of what was
cut and why, and then edit it based on their direction. The schema:

```json
{
  "source": "raw.mp4",
  "segments": [
    {"id": 3, "start": 12.40, "end": 16.85, "text": "the one mistake every agency makes",
     "keep": true, "note": "hook"},
    {"id": 1, "start": 0.00, "end": 4.20, "text": "hey guys so today um",
     "keep": false, "note": "weak cold open"}
  ]
}
```

Rules of the format:

- **Render order = array order.** To move the hook to the front, move its segment object
  to the top of the array. Repositioning is an editorial superpower — a strong line from
  minute 2 often makes a better opener than the actual opening.
- `keep: false` segments are skipped at render time but stay in the file, so decisions
  are reversible. Never delete segments; flip `keep` instead.
- `start`/`end` are seconds in the **source** video and can be nudged by hand for
  breathing room (e.g. extend an end by 0.15s if a word feels clipped).
- `note` is for humans — record *why* a cut was made so the user can overrule it.

Common editorial moves to offer the user: reposition the hook, drop tangents (mark whole
runs of segments `keep: false`), tighten the ending (reels should end on the strongest
sentence, not a sign-off).

## Step 4 — Render

```bash
python scripts/render_cuts.py <input-video> cuts.json -o final.mp4
```

Extracts every `keep: true` segment in array order and concatenates them with frame-
accurate re-encoding. Flags: `--vertical` crops/scales to 9:16 1080x1920 for
reels, `--crf 18` for quality, `--dry-run` to print the planned cut list without
rendering.

For animated word-by-word captions burned into the video, render through Remotion
instead — read `references/remotion-captions.md` when the user asks for captions.

## Step 5 — Preview and approve

Get the render in front of the user on their phone, where reels are actually judged:

- If a file-delivery tool is available (`SendUserFile` / `present_files`), send
  `final.mp4` directly.
- For a shareable mobile URL (the "review from your phone" flow), read
  `references/publish-preview.md` — it covers Cloudflare Pages/R2 upload and a minimal
  swipe-friendly review page.

After feedback, loop: edit `cuts.json` → re-render → re-send. Re-renders are cheap;
never ask the user to describe changes in video-editor terms — take their notes
("cut the part about pricing", "start with the question") and translate them into
`cuts.json` edits yourself.

## Troubleshooting

- **Words clipped at cut points** → widen the segment: subtract ~0.1s from `start`, add
  ~0.1s to `end`. The generator already pads by 0.08s, but some speakers need more.
- **Transcript timestamps drift** on long recordings → re-run transcription with a
  larger model; drift usually means the model was too small for the audio.
- **Choppy pacing** (too many cuts) → raise `--silence-threshold` so natural pauses
  survive; a reel that breathes outperforms one that gasps.
- **A/V desync after render** → the source has variable frame rate; normalize first:
  `ffmpeg -i raw.mp4 -vsync cfr -r 30 normalized.mp4` and re-run the pipeline on that.
