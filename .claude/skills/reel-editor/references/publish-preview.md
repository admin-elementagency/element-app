# Publishing a preview for mobile review

Reels get judged on a phone. After rendering, get `final.mp4` onto the user's phone
with the least friction available:

## Option 1 — direct file delivery (preferred when available)

If the session has a file-delivery tool (`SendUserFile`, `present_files`), send
`final.mp4` directly with a short caption summarizing the edit ("47s → 31s, 3 failed
takes cut, hook moved to front"). Done — no hosting needed.

## Option 2 — hosted preview link (the "/rc" review flow)

When the user wants a shareable link or an approve/reject flow, host the render plus a
tiny review page:

1. **Upload the video** to whatever object storage the project already uses. With
   Cloudflare (wrangler authenticated):

   ```bash
   npx wrangler r2 object put reel-previews/<slug>/final.mp4 --file final.mp4
   ```

   Any bucket with public or signed-URL access works — reuse the project's existing
   storage rather than introducing a new provider.

2. **Deploy a one-file review page** (Cloudflare Pages or the project's existing
   hosting): a full-bleed `<video playsinline controls>` sized 9:16, the cut summary
   underneath, and two `mailto:`/webhook buttons — Approve / Request changes. Keep it
   a single static `index.html`; this is a proof, not a product.

   ```bash
   npx wrangler pages deploy preview-page/ --project-name reel-preview
   ```

3. **Send the link** to the user. When they reply with change requests (however
   phrased — "rc", "request changes", or plain notes), translate the notes into
   `cuts.json` edits, re-render, re-upload to the same path (the URL stays stable),
   and tell them to refresh.

## Caution

- Never publish footage anywhere public-facing without the user knowing the URL is
  public; default to unlisted/signed URLs.
- Ask before creating new cloud resources (buckets, projects) — reuse existing ones
  when the project already has them.
