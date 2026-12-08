"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-16 z-30 h-[2px] bg-transparent"
    >
      <div
        className="h-full bg-[var(--accent)] transition-[width] duration-75"
        style={{ width: `${pct.toFixed(1)}%` }}
      />
    </div>
  );
}
