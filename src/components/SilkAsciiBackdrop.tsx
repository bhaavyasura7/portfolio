"use client";

import { useEffect, useRef } from "react";
import { subscribePointerField, SVG_FEATHER_MASK } from "@/lib/pointerField";
import {
  createRenderBuffers,
  renderSilkAsciiFrame,
} from "@/lib/silkAsciiRenderer";

const BASE_MASK_DIAMETER = 330;
const EXTRA_SPEED_DIAMETER = 65;

/**
 * Renders the animated Neon Noir "Silk Terminal" binary ASCII backdrop
 * plus a pointer-driven SVG mask lens revealing a brighter, crisper ASCII layer around the cursor.
 */
export function SilkAsciiBackdrop() {
  const baseCanvasRef = useRef<HTMLCanvasElement>(null);
  const revealCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const baseCanvas = baseCanvasRef.current;
    const revealCanvas = revealCanvasRef.current;
    const maskLayer = maskLayerRef.current;
    if (!baseCanvas) return;

    const baseCtx = baseCanvas.getContext("2d", { alpha: false });
    if (!baseCtx) return;

    const revealCtx = revealCanvas?.getContext("2d", { alpha: false }) ?? null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const buffers = createRenderBuffers(baseCtx);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let lastDraw = 0;
    let pointerVisible = false;
    const startTime = performance.now();

    const syncRevealFrame = () => {
      if (revealCtx && revealCanvas && pointerVisible) {
        revealCtx.drawImage(baseCanvas, 0, 0);
      }
    };

    const drawFrame = (timeSec: number) => {
      renderSilkAsciiFrame(baseCtx, width, height, timeSec, buffers);
      syncRevealFrame();
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      // Render 1:1 CSS pixels on Canvas2D so binary glyphs stay fast and sharp
      baseCanvas.width = width;
      baseCanvas.height = height;
      baseCanvas.style.width = `${width}px`;
      baseCanvas.style.height = `${height}px`;

      if (revealCanvas) {
        revealCanvas.width = width;
        revealCanvas.height = height;
        revealCanvas.style.width = `${width}px`;
        revealCanvas.style.height = `${height}px`;
      }

      drawFrame((performance.now() - startTime) / 1000);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const unsubscribePointer = subscribePointerField(
      ({ x, y, opacity, speed }) => {
        if (!maskLayer) return;

        const becameVisible = !pointerVisible && opacity > 0;
        pointerVisible = opacity > 0;
        if (becameVisible && revealCtx) {
          revealCtx.drawImage(baseCanvas, 0, 0);
        }

        const size = BASE_MASK_DIAMETER + speed * EXTRA_SPEED_DIAMETER;
        maskLayer.style.setProperty("--mx", `${x.toFixed(1)}px`);
        maskLayer.style.setProperty("--my", `${y.toFixed(1)}px`);
        maskLayer.style.setProperty("--mo", String(opacity));
        maskLayer.style.setProperty("--ms", `${size.toFixed(1)}px`);
      },
    );

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);

      if (document.visibilityState === "hidden") return;
      if (reducedMotion.matches) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
        return;
      }

      // Cap at ~30fps for smooth silk flicker without unnecessary fan spin
      if (now - lastDraw < 33) return;
      lastDraw = now;

      drawFrame((now - startTime) / 1000);
    };

    if (!reducedMotion.matches) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      unsubscribePointer();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="noir-overlay pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0509]"
    >
      {/* Subdued ambient Silk ASCII canvas across the background */}
      <canvas
        ref={baseCanvasRef}
        className="block h-full w-full opacity-[0.3]"
      />

      {/* Soft center cushion so foreground typography remains effortless to read */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_64%_48%_at_50%_50%,rgba(10,5,9,0.64)_0%,rgba(10,5,9,0.24)_58%,transparent_100%)]" />

      {/* Feathered SVG mask aperture revealing crisp luminous Silk ASCII near the pointer */}
      <div
        ref={maskLayerRef}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
        style={{
          opacity: "var(--mo, 0)",
          mixBlendMode: "screen",
          maskImage: SVG_FEATHER_MASK,
          WebkitMaskImage: SVG_FEATHER_MASK,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskSize: "var(--ms, 330px) var(--ms, 330px)",
          WebkitMaskSize: "var(--ms, 330px) var(--ms, 330px)",
          maskPosition:
            "calc(var(--mx, -999px) - (var(--ms, 330px) / 2)) calc(var(--my, -999px) - (var(--ms, 330px) / 2))",
          WebkitMaskPosition:
            "calc(var(--mx, -999px) - (var(--ms, 330px) / 2)) calc(var(--my, -999px) - (var(--ms, 330px) / 2))",
        }}
      >
        <canvas
          ref={revealCanvasRef}
          className="block h-full w-full brightness-[1.75] contrast-[1.2] saturate-[1.3]"
        />
      </div>
    </div>
  );
}
