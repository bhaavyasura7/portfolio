"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import srmLogoImg from "../../public/srm-ap-logo.png";
import hclLogoImg from "../../public/hcltech-logo.png";
import societiesLogoImg from "../../public/professional-societies-logo.png";
import {
  JOURNEY_MILESTONES,
  type JourneyMilestone,
} from "@/data/profile";
import { bindScopedPointerMask, SVG_FEATHER_MASK } from "@/lib/pointerField";

const WAVE_PATH =
  "M 40 72 C 70 72, 85 54, 120 54 C 192 54, 238 88, 310 88 C 382 88, 428 52, 500 52 C 572 52, 618 88, 690 88 C 762 88, 808 54, 880 54 C 916 54, 935 70, 958 70";

/** Every resting point on the wave (alternating crest / trough). */
const WAVE_POINTS: readonly { xPct: number; yPct: number; above: boolean }[] = [
  { xPct: 12, yPct: 38.57, above: true },
  { xPct: 31, yPct: 62.86, above: false },
  { xPct: 50, yPct: 37.14, above: true },
  { xPct: 69, yPct: 62.86, above: false },
  { xPct: 88, yPct: 38.57, above: true },
];

/** Which wave points to use for each milestone count, so nodes stay balanced. */
const LAYOUTS: Record<number, readonly number[]> = {
  1: [2],
  2: [1, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
};

const NODE_POSITIONS = (LAYOUTS[JOURNEY_MILESTONES.length] ?? LAYOUTS[5]).map((i) => WAVE_POINTS[i]);

function MilestoneEmblem({
  emblem,
  active,
}: {
  emblem: JourneyMilestone["emblem"];
  active: boolean;
}) {
  switch (emblem) {
    case "university":
      return (
        <Image
          src={srmLogoImg}
          alt=""
          aria-hidden="true"
          sizes="48px"
          draggable={false}
          className="h-full w-full select-none object-contain brightness-[1.22] contrast-[1.06] saturate-[1.15]"
        />
      );
    case "hcl":
      return (
        <Image
          src={hclLogoImg}
          alt=""
          aria-hidden="true"
          sizes="48px"
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      );
    case "society":
      return (
        <Image
          src={societiesLogoImg}
          alt=""
          aria-hidden="true"
          sizes="48px"
          draggable={false}
          className="h-full w-full select-none object-cover"
        />
      );
    case "github":
      return (
        <svg
          viewBox="0 0 24 24"
          fill={active ? "#ffffff" : "#e4e4e7"}
          className="h-9 w-9 transition-colors duration-200"
          aria-hidden="true"
        >
          <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.58 7.18 9.97.53.1.72-.23.72-.51 0-.25-.01-1.08-.01-1.96-2.64.49-3.32-.64-3.53-1.23-.12-.3-.63-1.23-1.08-1.48-.37-.2-.89-.69-.01-.7.82-.01 1.41.76 1.61 1.07.94 1.58 2.44 1.14 3.04.86.09-.68.37-1.14.67-1.4-2.33-.26-4.77-1.16-4.77-5.18 0-1.14.41-2.08 1.08-2.81-.11-.26-.47-1.33.1-2.77 0 0 .88-.28 2.89 1.07a9.9 9.9 0 0 1 2.63-.35c.89 0 1.79.12 2.63.35 2.01-1.36 2.89-1.07 2.89-1.07.57 1.44.21 2.51.1 2.77.67.73 1.08 1.66 1.08 2.81 0 4.03-2.45 4.92-4.79 5.18.38.33.71.96.71 1.94 0 1.4-.01 2.53-.01 2.88 0 .28.19.62.73.51A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5Z" />
        </svg>
      );
  }
}

const BASE_TIMELINE_MASK_DIAMETER = 240;
const EXTRA_TIMELINE_MASK_DIAMETER = 55;

/**
 * Monochrome horizontal wavy Experience timeline for desktop with a pointer-tracked
 * SVG mask lens reveal, collapsing cleanly to an interactive vertical rail on small viewports.
 */
export function ExperienceTimeline() {
  // Default focus on the latest milestone
  const [activeIndex, setActiveIndex] = useState(JOURNEY_MILESTONES.length - 1);
  const timelineRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const maskLayer = maskLayerRef.current;
    if (!timeline || !maskLayer) return;

    return bindScopedPointerMask(
      timeline,
      maskLayer,
      BASE_TIMELINE_MASK_DIAMETER,
      EXTRA_TIMELINE_MASK_DIAMETER,
      (lx, _ly, width) => {
        const pct = (lx / width) * 100;
        let nearestIdx = 0;
        let minDist = Infinity;
        for (let i = 0; i < NODE_POSITIONS.length; i += 1) {
          const d = Math.abs(pct - NODE_POSITIONS[i].xPct);
          if (d < minDist) {
            minDist = d;
            nearestIdx = i;
          }
        }
        setActiveIndex((prev) => (prev === nearestIdx ? prev : nearestIdx));
      },
    );
  }, []);

  const active = JOURNEY_MILESTONES[activeIndex];
  const progressClipRight = 100 - NODE_POSITIONS[activeIndex].xPct;

  return (
    <section
      id="experience"
      aria-labelledby="experience-section-heading"
      className="animate-bio-secondary relative w-full"
    >
      {/* Smooth vertical dissolve from hero Silk ASCII backdrop into pure solid #05060A */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-16 w-full bg-[linear-gradient(180deg,transparent_0%,#0a0509_100%)] sm:h-20"
      />

      <div className="w-full bg-[#0a0509] px-6 sm:px-12 md:px-20 lg:px-28 xl:px-36 2xl:px-44">
        <div className="w-full pt-6 pb-20 sm:pt-8 sm:pb-24 lg:pb-28">
          <h2
            id="experience-section-heading"
            className="text-[26px] font-semibold tracking-[-0.02em] text-zinc-50 sm:text-[30px]"
          >
            Journey
          </h2>

      {/* Desktop monochrome wavy horizontal timeline */}
      <div
        ref={timelineRef}
        className="relative mt-8 hidden h-[320px] w-full select-none md:block"
      >
        {/* Muted neutral spline rail */}
        <svg
          viewBox="0 0 1000 140"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="rgba(249, 168, 212, 0.2)"
            strokeWidth="1.75"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Crisp monochrome highlight progression up to active node */}
        <svg
          viewBox="0 0 1000 140"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full transition-[clip-path] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            clipPath: `inset(0 ${progressClipRight}% 0 0)`,
          }}
        >
          <path
            d={WAVE_PATH}
            fill="none"
            stroke="rgba(249, 168, 212, 0.7)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* SVG mask reveal layer illuminating the wave spline and architectural axis around cursor */}
        <div
          ref={maskLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 ease-out"
          style={{
            opacity: "var(--tmo, 0)",
            maskImage: SVG_FEATHER_MASK,
            WebkitMaskImage: SVG_FEATHER_MASK,
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskSize: "var(--tms, 240px) var(--tms, 240px)",
            WebkitMaskSize: "var(--tms, 240px) var(--tms, 240px)",
            maskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 240px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 240px) / 2))",
            WebkitMaskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 240px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 240px) / 2))",
            background:
              "radial-gradient(circle 130px at var(--tmx, -999px) var(--tmy, -999px), rgba(244, 114, 182, 0.07) 0%, transparent 72%)",
          }}
        >
          <svg
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            {/* Architectural horizon & waypoint tick marks revealed inside SVG mask */}
            <line
              x1="40"
              y1="70"
              x2="958"
              y2="70"
              stroke="rgba(249, 168, 212, 0.2)"
              strokeWidth="1"
              strokeDasharray="3 6"
              vectorEffect="non-scaling-stroke"
            />
            {NODE_POSITIONS.map((p) => {
              const x = p.xPct * 10;
              const y = (p.yPct / 100) * 140;
              return (
                <line
                  key={p.xPct}
                  x1={x}
                  y1={y - 11}
                  x2={x}
                  y2={y + 11}
                  stroke="rgba(249, 168, 212, 0.32)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              );
            })}
            <path
              d={WAVE_PATH}
              fill="none"
              stroke="rgba(252, 231, 243, 0.95)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            className="absolute top-1/2 left-[95.8%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-100"
          >
            <path
              d="M4 3.5L11.5 8L4 12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Clean non-stretched arrow tip at end of rail */}
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-[95.8%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-600"
        >
          <path
            d="M4 3.5L11.5 8L4 12.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Interactive milestone nodes */}
        {JOURNEY_MILESTONES.map((milestone, index) => {
          const pos = NODE_POSITIONS[index];
          const isCurrent = index === activeIndex;
          const isReached = index <= activeIndex;

          return (
            <div
              key={milestone.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${pos.xPct}%`, top: `${pos.yPct}%` }}
            >
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
                aria-label={`${milestone.title} (${milestone.period})`}
                aria-pressed={isCurrent}
                className="group relative flex cursor-pointer items-center justify-center focus:outline-none"
              >
                <div
                  className={`pointer-events-none absolute left-1/2 flex w-[142px] -translate-x-1/2 flex-col items-center text-center transition-opacity duration-200 ${
                    pos.above
                      ? "bottom-[calc(100%+18px)]"
                      : "top-[calc(100%+18px)]"
                  } opacity-100`}
                >
                  <div
                    className={`flex items-center justify-center overflow-hidden transition-all duration-200 ${
                      milestone.emblem === "university" || milestone.emblem === "society"
                        ? isCurrent
                          ? "h-12 w-12 rounded-full ring-2 ring-pink-300/75"
                          : "h-12 w-12 rounded-full ring-1 ring-white/20"
                        : milestone.emblem === "hcl"
                          ? isCurrent
                            ? "h-11 w-11 rounded-xl ring-2 ring-pink-300/75"
                            : "h-11 w-11 rounded-xl ring-1 ring-white/20"
                          : "h-11 w-11 p-0.5"
                    } ${pos.above ? "order-2 mt-2.5" : "order-1 mb-2.5"}`}
                  >
                    <MilestoneEmblem
                      emblem={milestone.emblem}
                      active={isCurrent || isReached}
                    />
                  </div>

                  <div className={pos.above ? "order-1" : "order-2"}>
                    <p
                      className={`text-[13.5px] font-semibold tracking-[-0.01em] transition-colors ${
                        isCurrent ? "text-zinc-50" : "text-zinc-200"
                      }`}
                    >
                      {milestone.shortLabel}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-zinc-500">
                      {milestone.period}
                    </p>
                  </div>
                </div>

                {/* Circular waypoint dot sitting cleanly on the curve */}
                <span
                  className={`flex h-5 w-5 items-center justify-center rounded-full border-2 bg-[#0a0509] transition-transform duration-200 ${
                    isCurrent
                      ? "scale-110 border-zinc-100"
                      : isReached
                        ? "border-zinc-400 group-hover:scale-105"
                        : "border-zinc-700 group-hover:scale-105 group-hover:border-zinc-500"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-colors duration-200 ${
                      isCurrent
                        ? "bg-zinc-100"
                        : isReached
                          ? "bg-zinc-400"
                          : "bg-zinc-600"
                    }`}
                  />
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Mobile compact vertical waypoint list */}
      <div className="mt-8 space-y-2 border-l border-zinc-800/90 pl-5 md:hidden">
        {JOURNEY_MILESTONES.map((milestone, index) => {
          const isCurrent = index === activeIndex;
          return (
            <button
              key={milestone.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-pressed={isCurrent}
              className={`relative flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left transition-colors ${
                isCurrent
                  ? "bg-zinc-900/90 text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span
                aria-hidden="true"
                className={`absolute top-1/2 -left-[25px] h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-zinc-600 ${
                  isCurrent ? "bg-zinc-100" : "bg-[#0a0509]"
                }`}
              />
              <span className="text-[15px] font-semibold">
                {milestone.title}
              </span>
              <span className="ml-3 shrink-0 text-[12px] text-zinc-500">
                {milestone.period}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active milestone readout */}
      <div
        key={active.id}
        className="mt-10 flex min-h-[120px] flex-col justify-between gap-6 border-t border-zinc-800/70 pt-7 lg:flex-row lg:items-start lg:gap-12"
      >
        <div className="max-w-[760px] space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-[19px] font-semibold tracking-[-0.015em] text-zinc-50 sm:text-[21px]">
              {active.title}
            </h3>
            <span className="rounded-[5px] bg-zinc-800/90 px-2.5 py-0.5 text-[13.5px] font-medium text-zinc-200">
              {active.role}
            </span>
            {active.cgpa ? (
              <span className="rounded-[5px] bg-pink-300/10 px-2.5 py-0.5 text-[13.5px] font-medium tabular-nums text-pink-200 ring-1 ring-pink-300/25">
                CGPA {active.cgpa}
              </span>
            ) : null}
            <span className="text-[13px] font-medium tabular-nums text-zinc-500">
              {active.period}
            </span>
          </div>

          <p className="text-[15.5px] leading-[1.74] text-zinc-300 sm:text-[16.5px]">
            {active.summary}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-[300px] lg:justify-end">
          {active.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-zinc-900 px-2.5 py-1 text-[12.5px] font-medium text-zinc-400"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
        </div>
      </div>
    </section>
  );
}
