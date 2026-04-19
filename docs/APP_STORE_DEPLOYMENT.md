# App Store deployment plan

The MVP in this repo is a **web app** (Next.js on Vercel). To ship it on the
**Apple App Store** without rewriting the product, the recommended path is to
wrap the same web app in a thin native shell. Below is the path we recommend,
the alternatives, and the App Store policies that will gate review.

---

## Recommended path — Capacitor wrapper around the existing Next.js app

[Capacitor](https://capacitorjs.com/) (by the Ionic team) lets you ship the
exact same web UI as a real native iOS/Android app. The `/preview` page is
already mobile-first; wrapping is mechanical.

### Why Capacitor over the alternatives
| Option | Pros | Cons |
|---|---|---|
| **Capacitor (recommended)** | Same codebase as the web app, one team, full native APIs (camera, push, in-app purchase). Apple has approved thousands of Capacitor apps. | Slightly larger binary than pure native. |
| Expo / React Native | Most native feel; great DX. | Means rewriting the UI; loses code parity with the web app. |
| PWA only ("Add to Home Screen") | Zero work. | Cannot list on the App Store. Apple still throttles PWA capabilities. |
| Apple WebKit "shell" (`WKWebView` only) | Tiny native code. | Risks rejection under Guideline 4.2 ("minimum functionality") if it's just a website wrapper. |

### Step-by-step
1. **Decouple the public web flow into a static export-friendly bundle.** The `/preview` route already works as a SPA; `app/api/preview/*` will keep running on Vercel and the iOS app will call those endpoints over HTTPS.
2. **Add Capacitor:**
   ```bash
   npm i -D @capacitor/cli
   npm i @capacitor/core @capacitor/ios @capacitor/camera @capacitor/share @capacitor/preferences
   npx cap init "Beauty Preview" com.elementagency.beautypreview --web-dir=out
   npx cap add ios
   ```
3. **Wire native camera** — replace the `<input type="file" capture>` in `SelfieUpload.tsx` with `Camera.getPhoto()` from `@capacitor/camera` when running inside a native shell. Use `Capacitor.isNativePlatform()` to branch.
4. **Configure App Transport Security** — point `CAPACITOR_SERVER_URL` at the Vercel domain so the app loads the latest UI without resubmission.
5. **Build & sign in Xcode**, distribute via TestFlight first.

### Apple-specific accounts & costs
- **Apple Developer Program** — $99/yr, organisational enrollment (D-U-N-S number required, ~2 weeks lead time).
- **App Store Connect** team set up with one Admin and one Developer.
- **TestFlight** — free; allow 90 days of external testing per build before public release.

---

## App Store review — what will trip us up

The app touches health/beauty visualisation. Expect these review questions and pre-empt them:

| Apple guideline | What it means for us | What we did about it |
|---|---|---|
| **1.4.1 Medical** — apps providing medical info must be accurate and not endanger users | Calling previews "predictions" or "results" is risky. | All UI strings say **"AI illustration"** or **"preview"**. The `Disclaimer` component is shown on the upload screen and again next to every result. |
| **2.1 App Completeness** | Demo / placeholder content gets rejected. | Mock mode is dev-only; the production build always has a configured AI provider. |
| **3.1.1 In-App Purchase** | Selling consultations is a real-world service → can be card-based. Selling additional **previews/credits** must use Apple IAP and pay 15-30%. | Consultations are booked, not paid for, in-app. Credit packs (if added later) will use IAP. |
| **4.2 Minimum Functionality** | A bare web wrapper gets bounced. | Native camera, native share sheet, native push notifications, offline gallery of past previews. |
| **5.1.1 Data Collection & Storage** | Selfies are sensitive personal data. | Privacy-policy URL, App Privacy nutrition label declaring **"Photos: linked to product personalisation, not used for tracking"**, and an explicit consent screen before the first upload. |
| **5.1.2 Data Use & Sharing** | We must disclose every third party that sees the photo. | Privacy policy lists Replicate (or fal.ai) and Supabase as sub-processors. |

We will **not** advertise the app as a medical device — that would push us into **HIPAA / FDA / SaMD** territory. The product is an aesthetic visualisation tool.

---

## Privacy & compliance checklist (before submission)

- [ ] Privacy Policy URL live (e.g. `elementagency.com/privacy/beauty-preview`)
- [ ] Terms of Service URL live
- [ ] Apple "App Privacy" form filled — Photos collected, used only for product functionality, not linked to identity unless the user submits the lead form
- [ ] DPA signed with Replicate (or fal.ai) and Supabase
- [ ] In-app deletion endpoint (`DELETE /api/me/data`) so we can satisfy CCPA / GDPR
- [ ] Age gate (13+ globally, 16+ in EU). Block under-18s entirely from cosmetic previews to dodge regulatory grey areas.
- [ ] Disclaimer surfaced **before** the camera opens AND on every result screen (already implemented)

---

## Release plan

| Week | Milestone |
|---|---|
| 1 | Replace mock provider with Replicate, run 50 internal QA generations across skin tones / ages, fix prompt drift. |
| 2 | Wire Supabase persistence, lead-form -> HubSpot webhook, soft-launch the web `/preview` to 3 friendly clinics. |
| 3 | Wrap with Capacitor, set up App Store Connect, submit first TestFlight build. |
| 4 | TestFlight beta with the same 3 clinics' patient lists (~200 testers). |
| 5 | Address Apple reviewer feedback (expect at least one rejection on Guideline 1.4.1 — medical claims). |
| 6 | Public App Store launch + Google Play submission (shared Capacitor codebase). |

---

## Where every artefact lives

| Artefact | Location |
|---|---|
| Source code (web + API) | This repo, branch `claude/beauty-preview-app-mvp-e1gSv` |
| Production hosting (web + API) | Vercel project `element-app` |
| Postgres + storage + auth | Supabase project `element-beauty-preview` (to create) |
| AI inference | Replicate account `elementagency` (model `google/nano-banana`) |
| iOS source (Capacitor wrapper) | New repo `element-beauty-ios` (sibling, generated by `npx cap add ios`) |
| App Store Connect | `apps.elementagency.com` Apple Developer team |
| Privacy / Terms pages | `elementagency.com/legal/*` (existing marketing site) |
| CRM (lead destination) | HubSpot, via a webhook from `/api/preview/lead` |
