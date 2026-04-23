"use client";
/* eslint-disable @next/next/no-img-element */

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, RefreshCw, CheckCircle2 } from "lucide-react";

type Props = {
  onCapture: (dataUrl: string) => void;
};

export function PhotoCapture({ onCapture }: Props) {
  const [mode, setMode] = useState<"choose" | "webcam" | "preview">("choose");
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => () => stopStream(), [stopStream]);

  const startWebcam = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 720, height: 720 },
        audio: false,
      });
      streamRef.current = stream;
      setMode("webcam");
      // Wait for video element to be mounted
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setError("Could not access camera. Try uploading a photo instead.");
    }
  };

  const snap = () => {
    const v = videoRef.current;
    if (!v) return;
    const size = Math.min(v.videoWidth, v.videoHeight);
    const sx = (v.videoWidth - size) / 2;
    const sy = (v.videoHeight - size) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1); // mirror so the captured frame matches preview
    ctx.drawImage(v, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.92);
    stopStream();
    setPreview(url);
    setMode("preview");
  };

  const onFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
      setMode("preview");
    };
    reader.readAsDataURL(file);
  };

  const retake = () => {
    setPreview(null);
    setMode("choose");
  };

  const confirm = () => {
    if (preview) onCapture(preview);
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Capture your photo</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Use a front-facing selfie in even lighting. Center your face within the frame for the most accurate preview.
          </p>
        </div>

        {error && (
          <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        {mode === "choose" && (
          <div className="grid gap-3 md:grid-cols-2">
            <Button onClick={startWebcam} className="bg-[var(--ea-yellow)] text-black hover:opacity-90 h-12">
              <Camera className="h-4 w-4" /> Use webcam
            </Button>
            <Button variant="outline" className="h-12" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Upload a photo
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            />
          </div>
        )}

        {mode === "webcam" && (
          <div className="space-y-3">
            <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-xl bg-black">
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover -scale-x-100"
              />
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute left-1/2 top-1/2 h-[70%] w-[55%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-[var(--ea-yellow)]/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
              </div>
            </div>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={retake}>Cancel</Button>
              <Button className="bg-[var(--ea-yellow)] text-black hover:opacity-90" onClick={snap}>
                <Camera className="h-4 w-4" /> Take photo
              </Button>
            </div>
          </div>
        )}

        {mode === "preview" && preview && (
          <div className="space-y-3">
            <div className="relative aspect-square w-full max-w-md mx-auto overflow-hidden rounded-xl bg-muted">
              <img src={preview} alt="Captured" className="h-full w-full object-cover" />
            </div>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={retake}>
                <RefreshCw className="h-4 w-4" /> Retake
              </Button>
              <Button className="bg-[var(--ea-yellow)] text-black hover:opacity-90" onClick={confirm}>
                <CheckCircle2 className="h-4 w-4" /> Use this photo
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
