"use client";

import React, { useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, Sparkles, ChevronRight, Crosshair } from "lucide-react";
import { TREATMENTS, type Treatment } from "./treatments";
/* eslint-disable @next/next/no-img-element */

type Intensities = Record<string, number>;

type Props = {
  photo: string;
  onContinue: (summary: { treatments: { id: string; label: string; intensity: number }[] }) => void;
  onBack: () => void;
};

type TreatmentGroup = { label: string; ids: string[] };

// Group L/R pairs into a single visual slider that drives both
const GROUPS: TreatmentGroup[] = [
  { label: "Lip Augmentation", ids: ["lips"] },
  { label: "Cheek Augmentation", ids: ["cheeks-l", "cheeks-r"] },
  { label: "Under-Eye Filler", ids: ["undereye-l", "undereye-r"] },
  { label: "Nasolabial Fold Filler", ids: ["nasolabial"] },
  { label: "Marionette Line Filler", ids: ["marionette"] },
  { label: "Forehead Toxin", ids: ["forehead"] },
  { label: "Brow Lift (Toxin)", ids: ["brow"] },
];

function RegionOverlay({
  t,
  v,
  photo,
}: {
  t: Treatment;
  v: number;
  photo: string;
}) {
  if (v <= 0) return null;
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          clipPath: t.clipPath,
          WebkitClipPath: t.clipPath,
          backgroundImage: `url(${photo})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: t.filter(v),
          transform: t.transform?.(v),
          transformOrigin: "center",
          willChange: "transform, filter",
        }}
      />
      {t.tint && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            clipPath: t.clipPath,
            WebkitClipPath: t.clipPath,
            background: t.tint(v),
            mixBlendMode: t.blendMode ?? "normal",
          }}
        />
      )}
    </>
  );
}

export function Simulator({ photo, onContinue, onBack }: Props) {
  // Pre-seed the lip slider so the divider preview shows an obvious
  // change the moment the simulator opens.
  const [intensities, setIntensities] = useState<Intensities>({ lips: 0.35 });
  const [split, setSplit] = useState(50);
  const [align, setAlign] = useState({ x: 0, y: 0, scale: 1 });
  const [showGuide, setShowGuide] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const overlayTransform = `translate(${align.x}%, ${align.y}%) scale(${align.scale})`;

  const setGroupIntensity = (group: TreatmentGroup, value: number) => {
    setIntensities((prev) => {
      const next = { ...prev };
      group.ids.forEach((id) => {
        next[id] = value / 100;
      });
      return next;
    });
  };

  const getGroupIntensity = (group: TreatmentGroup) => {
    const first = group.ids[0];
    return Math.round((intensities[first] ?? 0) * 100);
  };

  const activeCount = useMemo(
    () => GROUPS.filter((g) => getGroupIntensity(g) > 0).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [intensities]
  );

  const onPointerMove = (e: React.PointerEvent | PointerEvent) => {
    if (!dragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e as PointerEvent).clientX - rect.left) / rect.width;
    setSplit(Math.max(0, Math.min(1, x)) * 100);
  };

  const reset = () => setIntensities({});

  const handleContinue = () => {
    const summary = GROUPS.filter((g) => getGroupIntensity(g) > 0).map((g) => ({
      id: g.ids.join("+"),
      label: g.label,
      intensity: getGroupIntensity(g),
    }));
    onContinue({ treatments: summary });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
      <Card className="overflow-hidden">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--ea-yellow)]" />
              Simulated outcome
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              Drag the divider to compare
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div
            ref={containerRef}
            className="relative aspect-square w-full max-w-xl mx-auto overflow-hidden rounded-xl bg-muted select-none touch-none cursor-ew-resize"
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              onPointerMove(e);
            }}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => {
              dragging.current = false;
              e.currentTarget.releasePointerCapture?.(e.pointerId);
            }}
            onPointerCancel={() => (dragging.current = false)}
          >
            {/* Before image (base layer) */}
            <img src={photo} alt="Before" className="absolute inset-0 h-full w-full object-cover" />

            {/* After layer (clipped so "predicted" appears on the right of the divider) */}
            <div
              className="absolute inset-0"
              style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            >
              <img src={photo} alt="After" className="absolute inset-0 h-full w-full object-cover" />
              <div
                className="absolute inset-0"
                style={{ transform: overlayTransform, transformOrigin: "center" }}
              >
                {TREATMENTS.map((t) => (
                  <RegionOverlay key={t.id} t={t} v={intensities[t.id] ?? 0} photo={photo} />
                ))}
              </div>
            </div>

            {/* Alignment guide — helps the user line their face up with the scanner regions */}
            {showGuide && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ transform: overlayTransform, transformOrigin: "center" }}
              >
                <div className="absolute left-1/2 top-1/2 h-[74%] w-[58%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-[var(--ea-yellow)]/80" />
                <div className="absolute left-[20%] right-[20%] top-[42%] h-px bg-[var(--ea-yellow)]/60" />
                <div className="absolute left-1/2 top-[75%] -translate-x-1/2 text-[10px] font-semibold text-[var(--ea-yellow)] bg-black/50 rounded px-1.5 py-0.5">
                  lips
                </div>
              </div>
            )}

            {/* Split handle */}
            <div
              className="absolute top-0 bottom-0 w-px bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.2)]"
              style={{ left: `${split}%` }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white shadow-lg border flex items-center justify-center">
                <div className="flex items-center gap-0.5 text-xs font-semibold text-black">
                  <span>‹</span>
                  <span>›</span>
                </div>
              </div>
            </div>

            {/* Labels */}
            <div className="absolute left-3 top-3 text-xs font-semibold bg-black/60 text-white rounded px-2 py-1">
              BEFORE
            </div>
            <div className="absolute right-3 top-3 text-xs font-semibold bg-[var(--ea-yellow)] text-black rounded px-2 py-1">
              PREDICTED
            </div>
          </div>

          <p className="text-xs text-muted-foreground mt-3 text-center">
            MVP visualization. Regions are estimated from a centered front-facing selfie; the production
            model uses trained facial landmarks for clinical accuracy.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Treatments</CardTitle>
            <Badge className="bg-[var(--ea-yellow)] text-black hover:bg-[var(--ea-yellow)]">
              {activeCount} active
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {GROUPS.map((g) => {
            const v = getGroupIntensity(g);
            const first = TREATMENTS.find((t) => t.id === g.ids[0])!;
            return (
              <div key={g.label} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">{g.label}</label>
                  <span className="text-xs tabular-nums text-muted-foreground w-8 text-right">{v}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={v}
                  onChange={(e) => setGroupIntensity(g, Number(e.target.value))}
                  className="w-full accent-[var(--ea-yellow)]"
                />
                <p className="text-xs text-muted-foreground">{first.description}</p>
              </div>
            );
          })}

          <div className="pt-2 border-t space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Crosshair className="h-4 w-4 text-[var(--ea-yellow)]" />
                Align face
              </div>
              <button
                className="text-xs text-muted-foreground hover:text-foreground"
                onClick={() => setShowGuide((s) => !s)}
              >
                {showGuide ? "Hide guide" : "Show guide"}
              </button>
            </div>
            <p className="text-xs text-muted-foreground -mt-1">
              Nudge until the yellow oval wraps your face and the line sits on your eyes.
            </p>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Horizontal</label>
                <span className="text-xs tabular-nums text-muted-foreground w-10 text-right">{align.x}%</span>
              </div>
              <input
                type="range"
                min={-25}
                max={25}
                value={align.x}
                onChange={(e) => setAlign((a) => ({ ...a, x: Number(e.target.value) }))}
                className="w-full accent-[var(--ea-yellow)]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Vertical</label>
                <span className="text-xs tabular-nums text-muted-foreground w-10 text-right">{align.y}%</span>
              </div>
              <input
                type="range"
                min={-25}
                max={25}
                value={align.y}
                onChange={(e) => setAlign((a) => ({ ...a, y: Number(e.target.value) }))}
                className="w-full accent-[var(--ea-yellow)]"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs text-muted-foreground">Size</label>
                <span className="text-xs tabular-nums text-muted-foreground w-10 text-right">{align.scale.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={70}
                max={140}
                value={Math.round(align.scale * 100)}
                onChange={(e) => setAlign((a) => ({ ...a, scale: Number(e.target.value) / 100 }))}
                className="w-full accent-[var(--ea-yellow)]"
              />
            </div>
          </div>

          <div className="pt-2 border-t space-y-2">
            <Button variant="outline" className="w-full" onClick={reset}>
              <RotateCcw className="h-4 w-4" /> Reset all
            </Button>
            <Button
              className="w-full bg-[var(--ea-yellow)] text-black hover:opacity-90"
              onClick={handleContinue}
              disabled={activeCount === 0}
            >
              Book consultation <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="ghost" className="w-full" onClick={onBack}>
              Retake photo
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
