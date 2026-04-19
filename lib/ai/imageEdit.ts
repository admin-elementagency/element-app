// Provider abstraction for AI image editing.
//
// MVP supports two backends, selected by env:
//   1. Replicate  — set REPLICATE_API_TOKEN (default: google/nano-banana, the
//      Gemini 2.5 Flash Image model exposed on Replicate, which excels at
//      identity-preserving portrait edits).
//   2. fal.ai     — set FAL_KEY (default model: fal-ai/flux-pro/kontext).
//
// If neither is configured the function returns the original image unchanged
// and the caller flips the UI into a "demo / mock" state. This keeps the MVP
// runnable for everyone reviewing the repo without leaking spend.

export type ImageEditProvider = "replicate" | "fal" | "mock";

export interface ImageEditInput {
  /** data URL or https URL of the source portrait */
  imageUrl: string;
  /** full edit prompt assembled from the treatment catalog */
  prompt: string;
  /** treatment ids — passed through to provider metadata for traceability */
  treatmentIds: string[];
}

export interface ImageEditResult {
  provider: ImageEditProvider;
  imageUrl: string;
  /** raw provider response for debugging / Supabase logging */
  raw?: unknown;
}

export function detectProvider(): ImageEditProvider {
  if (process.env.REPLICATE_API_TOKEN) return "replicate";
  if (process.env.FAL_KEY) return "fal";
  return "mock";
}

export async function editImage(input: ImageEditInput): Promise<ImageEditResult> {
  const provider = detectProvider();
  if (provider === "replicate") return editWithReplicate(input);
  if (provider === "fal") return editWithFal(input);
  return { provider: "mock", imageUrl: input.imageUrl };
}

// --- Replicate (google/nano-banana — Gemini 2.5 Flash Image) ---

async function editWithReplicate(input: ImageEditInput): Promise<ImageEditResult> {
  const token = process.env.REPLICATE_API_TOKEN!;
  const model = process.env.REPLICATE_MODEL ?? "google/nano-banana";

  // Use the synchronous "Prefer: wait" predictions endpoint so the route can
  // respond in a single round-trip for the MVP. For production with longer
  // jobs, switch to webhook-based async.
  const res = await fetch(`https://api.replicate.com/v1/models/${model}/predictions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "wait=60",
    },
    body: JSON.stringify({
      input: {
        prompt: input.prompt,
        image_input: [input.imageUrl],
        output_format: "jpg",
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Replicate error ${res.status}: ${text}`);
  }
  const json = (await res.json()) as { output?: string | string[]; error?: string };
  if (json.error) throw new Error(`Replicate model error: ${json.error}`);

  const output = Array.isArray(json.output) ? json.output[0] : json.output;
  if (!output) throw new Error("Replicate returned no output");

  return { provider: "replicate", imageUrl: output, raw: json };
}

// --- fal.ai (fal-ai/flux-pro/kontext — image-to-image edit) ---

async function editWithFal(input: ImageEditInput): Promise<ImageEditResult> {
  const key = process.env.FAL_KEY!;
  const model = process.env.FAL_MODEL ?? "fal-ai/flux-pro/kontext";

  const res = await fetch(`https://fal.run/${model}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt: input.prompt,
      image_url: input.imageUrl,
      num_images: 1,
      output_format: "jpeg",
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`fal.ai error ${res.status}: ${text}`);
  }
  const json = (await res.json()) as { images?: { url: string }[] };
  const url = json.images?.[0]?.url;
  if (!url) throw new Error("fal.ai returned no image");

  return { provider: "fal", imageUrl: url, raw: json };
}
