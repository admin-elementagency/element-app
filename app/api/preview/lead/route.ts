import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

interface Body {
  name: string;
  email: string;
  phone?: string;
  treatmentIds: string[];
  previewId?: string | null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.name?.trim()) return NextResponse.json({ error: "Name is required" }, { status: 400 });
  if (!EMAIL.test(body.email ?? "")) return NextResponse.json({ error: "Valid email is required" }, { status: 400 });

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    // No DB configured — accept the lead but log it server-side so
    // clinics piloting the MVP can still see submissions in their logs.
    console.log("[lead]", JSON.stringify(body));
    return NextResponse.json({ ok: true, persisted: false });
  }

  const { error } = await supabase.from("leads").insert({
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone?.trim() || null,
    treatment_ids: body.treatmentIds ?? [],
    preview_id: body.previewId ?? null,
    user_agent: req.headers.get("user-agent"),
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, persisted: true });
}
