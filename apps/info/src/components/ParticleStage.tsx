"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/env";
import { onFirstInteraction } from "@/lib/schedule";

export default function ParticleStage() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion()) return;

    let stop: (() => void) | undefined;
    let cancelled = false;
    let started = false;

    const boot = async () => {
      if (started || cancelled) return;
      started = true;
      try {
        const { startParticles } = await import("@/lib/particles");
        if (cancelled) return;
        stop = await startParticles(host, () => {
          if (cancelled) return;
          setReady(true);
          host.closest("[data-morph]")?.classList.add("has-particles");
        });
      } catch {
        // Không có WebGL hoặc tải lỗi: giữ ảnh chân dung tĩnh.
        document.documentElement.classList.add("no-webgl");
      }
    };

    // Chỉ tải Three.js + hạt khi người dùng bắt đầu tương tác hoặc cuộn gần tới cảnh morph.
    const cancelInteract = onFirstInteraction(() => {
      void boot();
    });

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void boot();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(host);

    return () => {
      cancelled = true;
      cancelInteract();
      io.disconnect();
      stop?.();
    };
  }, []);

  return <div ref={hostRef} className={`morph-stage${ready ? " is-ready" : ""}`} aria-hidden="true" />;
}
