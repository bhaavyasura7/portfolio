"use client";

import { useEffect, useRef } from "react";
import { subscribePointerField } from "@/lib/pointerField";

/**
 * Subtle studio ambient light and restrained center focal dot tracking
 * the SVG mask pointer center on desktop fine-pointer devices.
 */
export function NoirCursorField() {
  const spotRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spot = spotRef.current;
    const dot = dotRef.current;
    if (!spot && !dot) return;

    return subscribePointerField(({ x, y, opacity, speed }) => {
      const px = `${x.toFixed(1)}px`;
      const py = `${y.toFixed(1)}px`;
      const op = String(opacity);

      if (spot) {
        spot.style.setProperty("--mx", px);
        spot.style.setProperty("--my", py);
        spot.style.setProperty("--mo", op);
      }

      if (dot) {
        const scale = 1 + speed * 0.3;
        dot.style.transform = `translate3d(${px}, ${py}, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        dot.style.opacity = op;
      }
    });
  }, []);

  return (
    <>
      <div
        ref={spotRef}
        aria-hidden="true"
        className="noir-overlay pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 ease-out"
        style={{
          opacity: "var(--mo, 0)",
          background:
            "radial-gradient(500px at var(--mx, 50%) var(--my, 50%), rgba(236, 72, 153, 0.06) 0%, transparent 70%)",
        }}
      />

      {/* Soft translucent focal dot anchoring the SVG mask aperture */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="noir-cursor-dot pointer-events-none fixed top-0 left-0 z-40 h-3.5 w-3.5 rounded-full bg-pink-200/50 opacity-0 shadow-[0_0_14px_rgba(244,114,182,0.35)] transition-opacity duration-300 ease-out will-change-transform"
      />
    </>
  );
}
