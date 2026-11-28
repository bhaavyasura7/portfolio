"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

interface AvatarBadge3DProps {
  children: ReactNode;
}

/**
 * Tactile 3D recessed circular frame with subtle pointer tilt and crisp depth.
 */
export function AvatarBadge3D({ children }: AvatarBadge3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    const clampedX = Math.max(-1, Math.min(1, nx));
    const clampedY = Math.max(-1, Math.min(1, ny));

    el.style.setProperty("--px", clampedX.toFixed(3));
    el.style.setProperty("--py", clampedY.toFixed(3));
    el.style.setProperty("--rx", `${(-clampedY * 5.5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(clampedX * 5.5).toFixed(2)}deg`);
    el.style.setProperty("--tilt-speed", "110ms");
  }

  function handlePointerLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--tilt-speed", "450ms");
  }

  return (
    <div
      className="animate-avatar-enter relative shrink-0"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Subtle grounded contact shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 left-1/2 h-6 w-[74%] -translate-x-1/2 rounded-full bg-black/75 blur-lg"
      />

      <div
        ref={cardRef}
        className="group relative h-[188px] w-[188px] rounded-full transition-transform ease-out will-change-transform sm:h-[216px] sm:w-[216px] lg:h-[248px] lg:w-[248px] xl:h-[272px] xl:w-[272px]"
        style={{
          transform:
            "perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
          transitionDuration: "var(--tilt-speed, 450ms)",
        }}
      >
        {/* Pink halo that fades in around the border on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[3px] rounded-full opacity-0 shadow-[0_0_0_2px_rgba(244,114,182,0.95),0_0_26px_6px_rgba(236,72,153,0.7),0_0_70px_14px_rgba(236,72,153,0.3)] transition-opacity duration-300 ease-out group-hover:opacity-100"
        />

        {/* Clean dark anodized bezel */}
        <div className="relative h-full w-full rounded-full bg-[linear-gradient(155deg,#4a2238_0%,#22101b_48%,#0f070c_100%)] p-[2px] shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85),0_6px_16px_-4px_rgba(0,0,0,0.65)]">
          {/* Whisper-thin accent edge, brightening to pink on hover */}
          <div
            aria-hidden="true"
            className="noir-bevel-ring pointer-events-none absolute inset-0 rounded-full bg-[linear-gradient(135deg,rgba(249,168,212,0.3),rgba(236,72,153,0.2),rgba(192,132,252,0.14))] p-[1px] opacity-65 transition-[opacity,filter] duration-300 group-hover:opacity-100 group-hover:brightness-[2.2]"
          />

          {/* Recessed dark studio interior */}
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#0f070c] shadow-[inset_0_8px_20px_rgba(0,0,0,0.88)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 bg-[radial-gradient(circle_at_50%_42%,#3a1a2e_0%,#1a0c16_55%,#0a0509_100%)] transition-transform duration-150 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--px, 0) * -2.5px), calc(var(--py, 0) * -2.5px), 0)",
              }}
            />

            {/* Elevated portrait foreground */}
            <div
              className="relative z-10 h-full w-full transition-transform duration-150 ease-out"
              style={{
                transform:
                  "translate3d(calc(var(--px, 0) * 2.5px), calc(var(--py, 0) * 2.5px), 0)",
                filter: "drop-shadow(0 8px 14px rgba(0, 0, 0, 0.78))",
              }}
            >
              {children}
            </div>

            {/* Subtle top glass lip catchlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),inset_0_-2px_6px_rgba(0,0,0,0.8)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
