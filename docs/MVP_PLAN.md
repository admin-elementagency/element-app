# Beauty Preview — MVP plan

## What it does (one line)
Patient uploads a selfie → picks treatments (Botox, fillers, lasers, peels, future-self projection) → sees a clinically-styled before/after slider on their own face → can request a consultation.

This is the same loop Ageless AI runs, scoped down to what we can ship in one sprint and run on our own infrastructure.

## What's in this MVP (already built on this branch)

| Layer | Where | Notes |
|---|---|---|
| Catalog of treatments + prompts | `lib/treatments.ts` | 5 categories, 18 treatments. Each carries the verbatim prompt sent to the image model and three intensity tiers. |
| Selfie capture / upload | `app/preview/_components/SelfieUpload.tsx` | Native camera on mobile, file-picker fallback, client-side downscale to 1280px. Photo never leaves the device until generation. |
| Treatment picker | `app/preview/_components/TreatmentPicker.tsx` | Category tabs, multi-select up to 3, intensity selector. |
| Before/after slider | `app/preview/_components/BeforeAfterSlider.tsx` | Touch + mouse drag, no extra deps. |
| Lead capture | `app/preview/_components/LeadForm.tsx` + `/api/preview/lead` | Stores name/email/phone/treatments and links to the preview that generated the lead. |
| AI generation | `app/api/preview/generate/route.ts` + `lib/ai/imageEdit.ts` | Provider-agnostic abstraction. Replicate (`google/nano-banana` = Gemini 2.5 Flash Image) by default; fal.ai (`flux-pro/kontext`) as a fallback. Returns the original image unchanged in "mock" mode if no key is set, so the UI is always reviewable. |
| Persistence | `lib/supabase/server.ts` + `supabase/schema.sql` | Two tables (`previews`, `leads`) and two storage buckets (`selfies` private, `previews` public). RLS on; only the service role (server) writes. |
| Disclaimers | inline on `/preview` | Required to keep us defensible (and to pass App Store medical-content review later). |

## Where everything lives (storage)

- **Code** — this Next.js repo (`admin-elementagency/element-app`), branch `claude/beauty-preview-app-mvp-e1gSv`. Deploys to **Vercel** (the existing host for the dashboard).
- **Database + auth + file storage** — **Supabase** (already a dependency in `package.json`). Two buckets:
  - `selfies/` — private, 30-day TTL via a scheduled function. Source images live here only if the user opts into "save my photo".
  - `previews/` — generated outputs; public, immutable, used for shareable links.
- **AI inference** — outsourced to Replicate (or fal.ai). No GPUs to run. The `editImage()` abstraction makes provider swapping a one-line change.
- **Secrets** — Vercel project env vars in production, `.env.local` in dev. See `.env.example`.

## What's intentionally _not_ in the MVP
- Auth / per-user accounts (we accept anonymous previews, identity is captured at lead-form time).
- "Beauty score" leaderboard (Ageless has it; legally fraught for a clinic-branded app — defer).
- Automated AI outreach (24/7 SMS bot). Replace with a CRM webhook to HubSpot / GoHighLevel for the first 3 clinic pilots.
- Native iOS app (see `APP_STORE_DEPLOYMENT.md` for the path).

## Running locally
```bash
cp .env.example .env.local        # fill in any keys you have; all are optional for demo mode
npm install
npm run dev                        # then visit http://localhost:3000/preview
```
With no AI keys set, `/preview` runs end-to-end in mock mode (the "after" image is the same as the "before") so UI work and stakeholder demos don't burn inference $$.

## Cost model (rough, per generated preview)
- Replicate `google/nano-banana`: ~$0.04 / image
- Supabase storage + writes: ~$0.0001 / preview
- Vercel function invocation: ~$0.0002
- **All-in ≈ $0.05 per preview**, vs. Ageless AI's pricing (not public, but reseller materials suggest $200-500/mo per clinic flat). At 1,000 previews/mo per clinic, our COGS is ~$50/mo and gross margin sits around 80% at a $250 price point.
