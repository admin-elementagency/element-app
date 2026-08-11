# Rendering with Remotion (animated word-by-word captions)

Use Remotion instead of `render_cuts.py` only when the user wants burned-in animated
captions. For a plain cut-together reel, ffmpeg is faster and has no Node dependency.

## Setup (one-time, in a subdirectory outside the app's build path)

```bash
npx create-video@latest reel-render --template blank
cd reel-render && npm install
```

## The composition

The pipeline's `transcript.json` and `cuts.json` are the only inputs. Build a
composition that:

1. Loads the source video with `<OffthreadVideo src={...} trimBefore={...} trimAfter={...}>`
   — one `<Sequence>` per `keep: true` segment, in cuts.json array order, each
   sequence's duration derived from `(end - start) * fps`.
2. Overlays captions from `transcript.json` words whose timestamps fall inside the
   segment's `[start, end]` window, offsetting each word's time by the segment's
   position in the output timeline (sum of durations of prior kept segments minus the
   segment's own `start`).
3. Styles captions for mobile: bottom third, ~64px bold, white with a heavy shadow or
   dark pill background, current word highlighted (scale 1.1 or accent color).

Keep the mapping code data-driven — read both JSON files in `calculateMetadata` /
props rather than hardcoding timings, so a cuts.json edit only needs a re-render.

## Render

```bash
npx remotion render src/index.ts Reel out/final.mp4 \
  --props='{"cuts":"../cuts.json","transcript":"../transcript.json","source":"../raw.mp4"}'
```

Match the composition fps to the source video's fps (probe with ffprobe) to avoid
judder, and set the composition to 1080x1920 for reels.
