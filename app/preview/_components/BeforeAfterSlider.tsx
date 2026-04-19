"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface Props {
  beforeUrl: string;
  afterUrl: string;
  alt?: string;
}

export function BeforeAfterSlider({ beforeUrl, afterUrl, alt = "Treatment preview" }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(50); // 0 = all before, 100 = all after
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    function move(clientX: number) {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const next = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setPos(next);
    }
    function onMouseMove(e: MouseEvent) { if (dragging) move(e.clientX); }
    function onTouchMove(e: TouchEvent) { if (dragging && e.touches[0]) move(e.touches[0].clientX); }
    function stop() { setDragging(false); }
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", stop);
    window.addEventListener("touchmove", onTouchMove);
    window.addEventListener("touchend", stop);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", stop);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", stop);
    };
  }, [dragging]);

  return (
    <div
      ref={containerRef}
      className="relative w-full overflow-hidden rounded-xl border bg-muted select-none"
      style={{ aspectRatio: "3 / 4" }}
      onMouseDown={(e) => { setDragging(true); }}
      onTouchStart={() => setDragging(true)}
    >
      {/* AFTER (full) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={afterUrl} alt={`${alt} — after`} className="absolute inset-0 h-full w-full object-cover" draggable={false} />

      {/* BEFORE (clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${pos}%` }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beforeUrl}
          alt={`${alt} — before`}
          className="h-full object-cover"
          style={{ width: containerRef.current?.clientWidth ?? "100%", maxWidth: "none" }}
          draggable={false}
        />
      </div>

      {/* Labels */}
      <div className="absolute top-3 left-3 rounded-full bg-black/60 px-2 py-1 text-xs font-medium text-white">Before</div>
      <div className="absolute top-3 right-3 rounded-full bg-black/60 px-2 py-1 text-xs font-medium text-white">After</div>

      {/* Handle */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white/90 cursor-ew-resize"
        style={{ left: `calc(${pos}% - 1px)` }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white shadow-lg flex items-center justify-center">
          <ChevronLeft className="h-4 w-4 text-black" />
          <ChevronRight className="h-4 w-4 text-black" />
        </div>
      </div>
    </div>
  );
}
