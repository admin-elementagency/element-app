"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Check,
  ChevronLeft,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { PhotoCapture } from "./PhotoCapture";
import { Simulator } from "./Simulator";

const EA_YELLOW = "#F2C94C";

type Step = "intro" | "lead" | "photo" | "simulate" | "book";

type Lead = {
  name: string;
  email: string;
  phone: string;
  location: string;
  consent: boolean;
};

type BookingSummary = { treatments: { id: string; label: string; intensity: number }[] };

const STEPS: { id: Step; label: string }[] = [
  { id: "intro", label: "Start" },
  { id: "lead", label: "Your details" },
  { id: "photo", label: "Photo" },
  { id: "simulate", label: "Simulate" },
  { id: "book", label: "Book" },
];

function StepIndicator({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.id === current);
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {STEPS.map((s, i) => {
        const active = i === idx;
        const done = i < idx;
        return (
          <React.Fragment key={s.id}>
            <div
              className={`flex items-center gap-2 text-sm ${
                active ? "text-foreground" : done ? "text-muted-foreground" : "text-muted-foreground/60"
              }`}
            >
              <div
                className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                  active
                    ? "bg-[var(--ea-yellow)] text-black"
                    : done
                    ? "bg-foreground text-background"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && <div className="h-px flex-1 min-w-4 bg-border" />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  const features = [
    "Lip Augmentation",
    "Cheek Augmentation",
    "Under-Eye Fillers",
    "Nasolabial Fold Fillers",
    "Marionette Line Fillers",
    "Forehead Toxins",
    "Brow Lift (Toxin)",
  ];
  return (
    <Card>
      <CardContent className="p-8 md:p-12 grid gap-8 md:grid-cols-2 items-center">
        <div className="space-y-5">
          <Badge className="bg-[var(--ea-yellow)]/20 text-foreground border-transparent">
            <Sparkles className="h-3 w-3" /> AI Facial Simulator
          </Badge>
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            See your results <em className="not-italic text-[var(--ea-yellow)]">before</em> you book.
          </h1>
          <p className="text-muted-foreground">
            Upload a selfie and preview how different aesthetic treatments could enhance your look. Adjust
            intensity in real time, compare before and after, then book a consultation with confidence.
          </p>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[var(--ea-yellow)]" /> {f}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 pt-2">
            <Button className="bg-[var(--ea-yellow)] text-black hover:opacity-90" onClick={onStart}>
              Start scan <ArrowRight className="h-4 w-4" />
            </Button>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Your photo never leaves your device in this MVP.
            </div>
          </div>
        </div>
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[var(--ea-yellow)]/40 via-[var(--ea-yellow)]/10 to-transparent border">
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative">
              <div className="h-48 w-48 md:h-56 md:w-56 rounded-full bg-background shadow-lg border grid place-items-center">
                <Sparkles className="h-16 w-16 text-[var(--ea-yellow)]" />
              </div>
              <div className="absolute -inset-6 rounded-full border-2 border-dashed border-[var(--ea-yellow)]/60 animate-[spin_20s_linear_infinite]" />
            </div>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex justify-between text-xs text-muted-foreground">
            <span>BEFORE</span>
            <span>PREDICTED</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LeadForm({
  initial,
  onSubmit,
  onBack,
}: {
  initial: Lead;
  onSubmit: (lead: Lead) => void;
  onBack: () => void;
}) {
  const [lead, setLead] = useState<Lead>(initial);
  const canSubmit = lead.name && /.+@.+\..+/.test(lead.email) && lead.consent;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tell us a bit about you</CardTitle>
        <CardDescription>
          We use this to send your results and, if you like, help a nearby provider reach out.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              value={lead.name}
              onChange={(e) => setLead({ ...lead, name: e.target.value })}
              placeholder="Jane Doe"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={lead.email}
              onChange={(e) => setLead({ ...lead, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input
              id="phone"
              type="tel"
              value={lead.phone}
              onChange={(e) => setLead({ ...lead, phone: e.target.value })}
              placeholder="(555) 123-4567"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">City / ZIP (optional)</Label>
            <Input
              id="location"
              value={lead.location}
              onChange={(e) => setLead({ ...lead, location: e.target.value })}
              placeholder="New York, NY"
            />
          </div>
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1 accent-[var(--ea-yellow)]"
            checked={lead.consent}
            onChange={(e) => setLead({ ...lead, consent: e.target.checked })}
          />
          <span className="text-muted-foreground">
            I consent to having my photo analyzed for cosmetic simulation purposes. I understand this is a
            visual preview and not a medical recommendation.
          </span>
        </label>
        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" onClick={onBack}>
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
          <Button
            className="bg-[var(--ea-yellow)] text-black hover:opacity-90"
            onClick={() => onSubmit(lead)}
            disabled={!canSubmit}
          >
            Continue <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function BookingConfirmation({
  lead,
  summary,
  onStartOver,
}: {
  lead: Lead;
  summary: BookingSummary;
  onStartOver: () => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Check className="h-5 w-5 text-[var(--ea-yellow)]" /> You&apos;re pre-qualified!
        </CardTitle>
        <CardDescription>
          A concierge will reach out to {lead.email} to schedule your consultation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="text-sm font-medium mb-2">Treatments you&apos;re interested in</div>
          <div className="flex flex-wrap gap-2">
            {summary.treatments.map((t) => (
              <Badge key={t.id} className="bg-[var(--ea-yellow)]/20 text-foreground border-transparent">
                {t.label} · {t.intensity}%
              </Badge>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 text-sm">
          <div className="rounded-lg border p-4">
            <div className="text-muted-foreground text-xs mb-1">Contact</div>
            <div className="font-medium">{lead.name}</div>
            <div>{lead.email}</div>
            {lead.phone && <div>{lead.phone}</div>}
            {lead.location && <div>{lead.location}</div>}
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-muted-foreground text-xs mb-1">Next step</div>
            <div className="font-medium">Book your consultation</div>
            <p className="text-muted-foreground text-xs mt-1">
              Review your simulated outcome with a provider and build a personalized treatment plan.
            </p>
            <Button className="mt-3 bg-[var(--ea-yellow)] text-black hover:opacity-90" size="sm">
              <Calendar className="h-4 w-4" /> Pick a time
            </Button>
          </div>
        </div>
        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" onClick={onStartOver}>
            Run another scan
          </Button>
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            Back to dashboard
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function FaceScannerPage() {
  const [step, setStep] = useState<Step>("intro");
  const [lead, setLead] = useState<Lead>({
    name: "",
    email: "",
    phone: "",
    location: "",
    consent: false,
  });
  const [photo, setPhoto] = useState<string | null>(null);
  const [summary, setSummary] = useState<BookingSummary | null>(null);

  const reset = () => {
    setPhoto(null);
    setSummary(null);
    setStep("intro");
  };

  return (
    <div style={{ "--ea-yellow": EA_YELLOW } as React.CSSProperties} className="min-h-screen bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-[var(--ea-yellow)]" />
            <span className="text-sm font-semibold">Element · Face Scanner</span>
          </Link>
          <Badge variant="outline" className="text-xs">MVP</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 md:px-6 py-8 space-y-6">
        <StepIndicator current={step} />

        {step === "intro" && <Intro onStart={() => setStep("lead")} />}

        {step === "lead" && (
          <LeadForm
            initial={lead}
            onBack={() => setStep("intro")}
            onSubmit={(l) => {
              setLead(l);
              setStep("photo");
            }}
          />
        )}

        {step === "photo" && (
          <div className="space-y-4">
            <PhotoCapture
              onCapture={(url) => {
                setPhoto(url);
                setStep("simulate");
              }}
            />
            <Button variant="ghost" onClick={() => setStep("lead")}>
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
          </div>
        )}

        {step === "simulate" && photo && (
          <Simulator
            photo={photo}
            onBack={() => setStep("photo")}
            onContinue={(s) => {
              setSummary(s);
              setStep("book");
            }}
          />
        )}

        {step === "book" && summary && (
          <BookingConfirmation lead={lead} summary={summary} onStartOver={reset} />
        )}
      </main>
    </div>
  );
}
