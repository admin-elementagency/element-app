"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { CATEGORIES, TREATMENTS, type TreatmentCategory } from "@/lib/treatments";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Props {
  selected: string[];
  intensity: "subtle" | "natural" | "dramatic";
  onChange: (next: string[]) => void;
  onIntensityChange: (next: "subtle" | "natural" | "dramatic") => void;
  maxSelections?: number;
}

export function TreatmentPicker({ selected, intensity, onChange, onIntensityChange, maxSelections = 3 }: Props) {
  const [activeCat, setActiveCat] = useState<TreatmentCategory>("neuromodulator");

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      if (selected.length >= maxSelections) return;
      onChange([...selected, id]);
    }
  }

  const filtered = TREATMENTS.filter((t) => t.category === activeCat);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCat(c.id)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${
              activeCat === c.id ? "bg-foreground text-background border-foreground" : "bg-background text-foreground border-border hover:bg-muted"
            }`}
          >
            <span className="mr-1.5">{c.emoji}</span>
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {filtered.map((t) => {
          const isSel = selected.includes(t.id);
          const disabled = !isSel && selected.length >= maxSelections;
          return (
            <Card
              key={t.id}
              role="button"
              aria-pressed={isSel}
              aria-disabled={disabled}
              onClick={() => !disabled && toggle(t.id)}
              className={`cursor-pointer transition ${isSel ? "ring-2 ring-foreground" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : "hover:bg-muted/40"}`}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">{t.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.area}</div>
                  </div>
                  {isSel && (
                    <div className="h-6 w-6 rounded-full bg-foreground text-background flex items-center justify-center">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-2">{t.blurb}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="rounded-xl border p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-medium">Intensity</div>
          <Badge variant="outline">{selected.length}/{maxSelections} selected</Badge>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(["subtle", "natural", "dramatic"] as const).map((k) => (
            <button
              key={k}
              onClick={() => onIntensityChange(k)}
              className={`px-3 py-2 rounded-md text-sm border ${
                intensity === k ? "bg-foreground text-background border-foreground" : "bg-background hover:bg-muted"
              }`}
            >
              {k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
