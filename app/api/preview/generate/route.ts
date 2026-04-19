import { NextResponse } from "next/server";
import { editImage } from "@/lib/ai/imageEdit";
import { buildEditPrompt } from "@/lib/treatments";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

interface Body {
  image: string; // data URL
  treatmentIds: string[];
  intensity?: "subtle" | "natural" | "dramatic";
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.image?.startsWith("data:image/")) {
    return NextResponse.json({ error: "Image must be a base64 data URL" }, { status: 400 });
  }
  if (!Array.isArray(body.treatmentIds) || body.treatmentIds.length === 0) {
    return NextResponse.json({ error: "Pick at least one treatment" }, { status: 400 });
  }
  if (body.treatmentIds.length > 5) {
    return NextResponse.json({ error: "Max 5 treatments per preview" }, { status: 400 });
  }

  const prompt = buildEditPrompt(body.treatmentIds, body.intensity ?? "natural");

  let result;
  try {
    result = await editImage({ imageUrl: body.image, prompt, treatmentIds: body.treatmentIds });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Generation failed" },
      { status: 502 },
    );
  }

  // Best-effort persistence — never block the user response on Supabase.
  let previewId: string | null = null;
  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("previews")
        .insert({
          provider: result.provider,
          treatment_ids: body.treatmentIds,
          intensity: body.intensity ?? "natural",
          prompt,
          result_url: result.imageUrl,
        })
        .select("id")
        .single();
      if (!error && data) previewId = data.id as string;
    } catch {
      // ignore — preview still returned to user
    }
  }

  return NextResponse.json({
    imageUrl: result.imageUrl,
    provider: result.provider,
    previewId,
  });
}
