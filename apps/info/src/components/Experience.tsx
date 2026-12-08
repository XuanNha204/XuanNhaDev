"use client";

import { useEffect } from "react";
import { prefersReducedMotion, scene } from "@/lib/env";
import { onFirstInteraction } from "@/lib/schedule";

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

export default function Experience() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    if (reduced) {
      document.documentElement.classList.add("is-reduced");
      return;
    }

    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const init = async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      const onTick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      // Anchor smooth scroll (#lien-he)
      const onAnchorClick = (e: MouseEvent) => {
        const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!target) return;
        const id = target.getAttribute("href");
        if (!id || id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el as HTMLElement, { duration: 1.3 });
      };
      document.addEventListener("click", onAnchorClick);

      const triggers: ScrollTrigger[] = [];

      // 1) HERO: thu nhẹ & mờ dần khi cuộn xuống
      const heroEl = document.querySelector<HTMLElement>("[data-hero]");
      const heroInner = document.querySelector<HTMLElement>("[data-hero-inner]");
      const scrollCue = document.querySelector<HTMLElement>(".scroll-cue");
      if (heroEl && heroInner) {
        triggers.push(
          ScrollTrigger.create({
            trigger: heroEl,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              const p = self.progress;
              heroInner.style.transform = `translate3d(0, ${p * -64}px, 0) scale(${1 - p * 0.06})`;
              heroInner.style.opacity = String(clamp(1 - p * 1.45, 0, 1));
              if (scrollCue) scrollCue.style.opacity = String(clamp(1 - p * 4, 0, 1));
            },
          }),
        );
      }

      // 2) PARTICLE MORPH: cuộn qua 3 từ khoá đồng bộ với 3 giai đoạn hạt
      const morphEl = document.querySelector<HTMLElement>("[data-morph]");
      if (morphEl) {
        const words = Array.from(morphEl.querySelectorAll<HTMLElement>("[data-word]"));
        const steps = Array.from(morphEl.querySelectorAll<HTMLElement>("[data-step]"));

        // Khoảng hiển thị cho 3 từ: 0 ("Ý tưởng."), 1 ("Code."), 2 ("Sản phẩm.")
        const windows: [number, number, number, number][] = [
          [0.0, 0.06, 0.2, 0.3],
          [0.24, 0.34, 0.48, 0.58],
          [0.54, 0.65, 0.84, 0.96],
        ];

        const applyMorph = (p: number) => {
          scene.morph = p;
          words.forEach((el, i) => {
            const [a, b, c, d] = windows[i]!;
            let alpha = 0;
            let shift = 28;
            if (p <= a || p >= d) {
              alpha = 0;
              shift = p <= a ? 28 : -24;
            } else if (p < b) {
              const k = (p - a) / (b - a);
              alpha = k;
              shift = (1 - k) * 28;
            } else if (p <= c) {
              alpha = 1;
              shift = 0;
            } else {
              const k = (p - c) / (d - c);
              alpha = 1 - k;
              shift = -k * 24;
            }
            el.style.opacity = alpha.toFixed(3);
            el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
          });

          steps.forEach((step, i) => {
            const span = step.firstElementChild as HTMLElement | null;
            if (!span) return;
            const segStart = i / 3;
            const fill = clamp((p - segStart) * 3, 0, 1);
            span.style.transform = `scaleY(${fill.toFixed(3)})`;
            step.classList.toggle("is-active", fill > 0.02 && fill < 0.99);
          });
        };

        applyMorph(0);
        triggers.push(
          ScrollTrigger.create({
            trigger: morphEl,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => applyMorph(self.progress),
          }),
        );
      }

      // 3) KỸ NĂNG 3D TUNNEL: chữ bay từ xa xuyên qua điểm nhìn
      const tunnelEl = document.querySelector<HTMLElement>("[data-tunnel]");
      if (tunnelEl) {
        const items = Array.from(tunnelEl.querySelectorAll<HTMLElement>(".tunnel-item")).map((el) => ({
          el,
          x: Number(el.dataset.x ?? 0),
          y: Number(el.dataset.y ?? 0),
          z: Number(el.dataset.z ?? -500),
        }));
        const title = tunnelEl.querySelector<HTMLElement>(".tunnel-title");
        const travel = 5600;

        const applyTunnel = (p: number) => {
          const isMobile = window.innerWidth < 768;
          const spread = isMobile ? 0.62 : 1;
          if (title) {
            const titleAlpha = clamp(1 - p * 4.5, 0, 1);
            title.style.opacity = titleAlpha.toFixed(3);
            title.style.transform = `translate3d(0, ${(-p * 60).toFixed(1)}px, 0) scale(${(1 + p * 0.12).toFixed(3)})`;
          }
          for (const item of items) {
            const z = item.z + p * travel;
            // Hiển thị từ z = -2200 tới z = +650 (phía sau camera)
            const fadeIn = clamp((z + 2200) / 1100, 0, 1);
            const fadeOut = clamp((580 - z) / 360, 0, 1);
            const alpha = fadeIn * fadeOut;
            const blur = z < -900 ? clamp((-900 - z) / 260, 0, 5) : z > 220 ? clamp((z - 220) / 80, 0, 6) : 0;
            item.el.style.opacity = alpha.toFixed(3);
            item.el.style.transform = `translate3d(${(item.x * spread).toFixed(2)}vmin, ${(item.y * spread).toFixed(2)}vmin, ${z.toFixed(1)}px)`;
            item.el.style.filter = blur > 0.25 ? `blur(${blur.toFixed(1)}px)` : "none";
          }
        };

        applyTunnel(0);
        triggers.push(
          ScrollTrigger.create({
            trigger: tunnelEl,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => applyTunnel(self.progress),
          }),
        );
      }

      // 4) OUTRO: xuất hiện chậm, chắc chắn
      const outroEl = document.querySelector<HTMLElement>("[data-outro]");
      if (outroEl) {
        const lines = outroEl.querySelectorAll<HTMLElement>(".outro-line");
        const pills = outroEl.querySelectorAll<HTMLElement>(".outro-links li");
        gsap.set(lines, { y: 40, opacity: 0 });
        gsap.set(pills, { y: 20, opacity: 0 });
        triggers.push(
          ScrollTrigger.create({
            trigger: outroEl,
            start: "top 72%",
            once: true,
            onEnter: () => {
              gsap.to(lines, { y: 0, opacity: 1, duration: 1.0, stagger: 0.14, ease: "power3.out" });
              gsap.to(pills, { y: 0, opacity: 1, duration: 0.85, stagger: 0.08, delay: 0.25, ease: "power3.out" });
            },
          }),
        );
      }

      document.documentElement.classList.add("has-motion");

      cleanup = () => {
        document.removeEventListener("click", onAnchorClick);
        triggers.forEach((t) => t.kill());
        gsap.ticker.remove(onTick);
        lenis.destroy();
      };
    };

    const cancelInteract = onFirstInteraction(() => {
      void init();
    });

    return () => {
      cancelled = true;
      cancelInteract();
      cleanup?.();
    };
  }, []);

  return null;
}
