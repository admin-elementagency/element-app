"use client";

import { useRef, useState } from "react";
import { Camera, Upload, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  onReady: (dataUrl: string) => void;
}

const MAX_DIMENSION = 1280; // px — keeps payload <2MB and matches model sweet-spot

async function fileToDownscaledDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", 0.9);
}

export function SelfieUpload({ onReady }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function handle(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    try {
      const dataUrl = await fileToDownscaledDataUrl(file);
      onReady(dataUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read image");
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="h-40 w-40 rounded-full border-2 border-dashed border-muted-foreground/40 flex items-center justify-center text-muted-foreground">
            <Camera className="h-10 w-10" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">Upload a selfie</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Front-facing, even lighting, no glasses. Your photo never leaves your device until you tap <strong>Generate</strong>.
            </p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => cameraInput.current?.click()}>
              <Camera className="h-4 w-4" /> Take photo
            </Button>
            <Button variant="outline" onClick={() => fileInput.current?.click()}>
              <Upload className="h-4 w-4" /> Choose file
            </Button>
          </div>
          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive">
              <RotateCcw className="h-4 w-4" /> {error}
            </div>
          )}
          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => handle(e.target.files?.[0])}
          />
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handle(e.target.files?.[0])}
          />
        </div>
      </CardContent>
    </Card>
  );
}
