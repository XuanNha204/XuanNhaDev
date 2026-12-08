"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/env";
import { afterFirstPaint } from "@/lib/schedule";

export default function HeroShader() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const cancelSchedule = afterFirstPaint(async () => {
      try {
        const { startHeroShader } = await import("@/lib/hero-shader");
        if (cancelled) return;
        stop = startHeroShader(canvas, {
          reducedMotion: prefersReducedMotion(),
          onReady: () => setReady(true),
        });
      } catch {
        // Không có WebGL: giữ nền gradient CSS tĩnh.
        document.documentElement.classList.add("no-webgl");
      }
    });
    return () => {
      cancelled = true;
      cancelSchedule();
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className={`hero-canvas${ready ? " is-ready" : ""}`} aria-hidden="true" />;
}
