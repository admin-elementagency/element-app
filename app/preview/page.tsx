"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowLeft, Download, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SelfieUpload } from "./_components/SelfieUpload";
import { TreatmentPicker } from "./_components/TreatmentPicker";
import { BeforeAfterSlider } from "./_components/BeforeAfterSlider";
import { LeadForm } from "./_components/LeadForm";
import { getTreatment } from "@/lib/treatments";

type Step = "upload" | "choose" | "result";

export default function PreviewPage() {
  const [step, setStep] = useState<Step>("upload");
  const [selfie, setSelfie] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [intensity, setIntensity] = useState<"subtle" | "natural" | "dramatic">("natural");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<{ imageUrl: string; previewId: string | null; provider: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    if (!selfie || selected.length === 0) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/preview/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: selfie, treatmentIds: selected, intensity }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Generation failed");
      setResult({ imageUrl: json.imageUrl, previewId: json.previewId ?? null, provider: json.provider });
      setStep("result");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  function reset() {
    setStep("upload");
    setSelfie(null);
    setSelected([]);
    setResult(null);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-5xl flex items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Element
          </Link>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="font-semibold">Beauty Preview</span>
            <Badge variant="outline" className="ml-1">MVP</Badge>
          </div>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 pb-24 space-y-6">
        <Stepper step={step} />

        {step === "upload" && (
          <div className="space-y-6">
            <Hero />
            <SelfieUpload
              onReady={(url) => {
                setSelfie(url);
                setStep("choose");
              }}
            />
            <Disclaimer />
          </div>
        )}

        {step === "choose" && selfie && (
          <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
            <Card>
              <CardHeader>
                <CardTitle>Your photo</CardTitle>
                <CardDescription>Make sure your face is clearly visible.</CardDescription>
              </CardHeader>
              <CardContent>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selfie} alt="Your selfie" className="w-full rounded-xl border object-cover" />
                <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => setStep("upload")}>
                  <RefreshCw className="h-4 w-4" /> Use a different photo
                </Button>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Pick up to 3 treatments</CardTitle>
                  <CardDescription>Combine treatments to see a layered result, or pick a single area.</CardDescription>
                </CardHeader>
                <CardContent>
                  <TreatmentPicker
                    selected={selected}
                    intensity={intensity}
                    onChange={setSelected}
                    onIntensityChange={setIntensity}
                  />
                </CardContent>
              </Card>

              {error && <div className="text-sm text-destructive">{error}</div>}

              <Button
                onClick={generate}
                disabled={selected.length === 0 || generating}
                className="w-full"
                size="lg"
              >
                {generating ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Generating preview…</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Generate my preview</>
                )}
              </Button>
            </div>
          </div>
        )}

        {step === "result" && selfie && result && (
          <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
            <div className="space-y-3">
              <BeforeAfterSlider beforeUrl={selfie} afterUrl={result.imageUrl} />
              {result.provider === "mock" && (
                <Card className="border-amber-500/40">
                  <CardContent className="p-3 text-xs text-muted-foreground">
                    Demo mode — no AI provider configured. Set <code>REPLICATE_API_TOKEN</code> or <code>FAL_KEY</code> to generate real previews.
                  </CardContent>
                </Card>
              )}
              <div className="flex flex-wrap gap-2">
                {selected.map((id) => {
                  const t = getTreatment(id);
                  return t ? <Badge key={id} variant="secondary">{t.label}</Badge> : null;
                })}
                <Badge variant="outline">{intensity}</Badge>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep("choose")}>
                  <RefreshCw className="h-4 w-4" /> Try another combination
                </Button>
                <a href={result.imageUrl} download={`preview.jpg`}>
                  <Button variant="outline"><Download className="h-4 w-4" /> Download</Button>
                </a>
                <Button variant="ghost" onClick={reset}>Start over</Button>
              </div>
            </div>
            <div className="space-y-4">
              <LeadForm treatmentIds={selected} previewId={result.previewId} />
              <Disclaimer />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Hero() {
  return (
    <div className="text-center space-y-3 pt-2">
      <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">See yourself, refreshed.</h1>
      <p className="text-muted-foreground max-w-xl mx-auto">
        Upload a selfie and preview clinically realistic results from Botox, fillers, lasers, peels and skincare —
        all on your own face, in seconds.
      </p>
    </div>
  );
}

function Stepper({ step }: { step: Step }) {
  const steps: { id: Step; label: string }[] = [
    { id: "upload", label: "Selfie" },
    { id: "choose", label: "Treatments" },
    { id: "result", label: "Preview" },
  ];
  const idx = steps.findIndex((s) => s.id === step);
  return (
    <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
      {steps.map((s, i) => (
        <div key={s.id} className="flex items-center gap-2">
          <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-medium ${i <= idx ? "bg-foreground text-background" : "bg-muted"}`}>
            {i + 1}
          </div>
          <span className={i === idx ? "text-foreground font-medium" : ""}>{s.label}</span>
          {i < steps.length - 1 && <div className="h-px w-8 bg-border" />}
        </div>
      ))}
    </div>
  );
}

function Disclaimer() {
  return (
    <Card className="bg-muted/40 border-dashed">
      <CardContent className="p-4 flex gap-3 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0" />
        <p>
          Previews are AI illustrations — not a medical diagnosis or guarantee of outcome. Real results vary by anatomy,
          provider technique and product choice. Always consult a licensed clinician before any cosmetic procedure.
        </p>
      </CardContent>
    </Card>
  );
}
