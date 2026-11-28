"use client";

import { useEffect, useRef, useState } from "react";
import { getSkillBrandColor, SkillIcon } from "@/components/SkillIcons";
import { bindScopedPointerMask, SVG_FEATHER_MASK } from "@/lib/pointerField";

const REVERSE_WAVE_PATH =
  "M 960 46 C 875 30, 775 62, 665 46 C 555 30, 445 60, 335 45 C 225 30, 125 56, 42 46";

const TOP_ROW_SKILLS: readonly string[] = [
  "Go",
  "Apache Kafka",
  "PyTorch",
  "React",
  "Socket.io",
  "Docker",
  "scikit-learn",
  "TypeScript",
  "SQLite",
  "Redis",
  "Flask",
  "OpenAI",
];

const BOTTOM_ROW_SKILLS: readonly string[] = [
  "Python",
  "PostgreSQL",
  "Kotlin",
  "Node.js",
  "OpenCV",
  "WebRTC",
  "MongoDB",
  "JavaScript",
  "Ollama",
  "MySQL",
  "Express.js",
  "Vite",
  "Git",
];

function shortSkillName(name: string): string {
  return name.startsWith("AWS (") ? "AWS" : name;
}

/**
 * Staggered Skills showcase aligned above and below a monochrome reverse wavy arrow
 * (without checkpoints), featuring a pointer-tracked SVG mask highlight.
 */
export function SkillsSection() {
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const waveBoxRef = useRef<HTMLDivElement>(null);
  const maskLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const waveBox = waveBoxRef.current;
    const maskLayer = maskLayerRef.current;
    if (!waveBox || !maskLayer) return;

    return bindScopedPointerMask(waveBox, maskLayer, 260, 55);
  }, []);

  const renderLogoButton = (name: string, labelPlacement: "above" | "below") => {
    const isHovered = hoveredSkill === name;
    const brandColor = getSkillBrandColor(name);

    return (
      <button
        key={name}
        type="button"
        onMouseEnter={() => setHoveredSkill(name)}
        onMouseLeave={() => setHoveredSkill(null)}
        onFocus={() => setHoveredSkill(name)}
        onBlur={() => setHoveredSkill(null)}
        aria-label={name}
        className="group/logo relative flex cursor-pointer items-center justify-center p-1.5 transition-transform duration-200 hover:scale-120 focus:outline-none"
      >
        <span
          className="transition-all duration-200"
          style={{
            filter: isHovered
              ? `drop-shadow(0 0 10px ${brandColor}66)`
              : undefined,
          }}
        >
          <SkillIcon
            name={name}
            className={`h-7 w-7 transition-opacity duration-200 lg:h-8 lg:w-8 ${
              isHovered ? "opacity-100" : "opacity-85 group-hover/logo:opacity-100"
            }`}
          />
        </span>

        {/* Crisp minimal name tooltip strictly on hover/focus */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[11.5px] font-medium text-zinc-200 opacity-0 transition-opacity duration-150 group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100 ${
            labelPlacement === "above"
              ? "bottom-[calc(100%+6px)]"
              : "top-[calc(100%+6px)]"
          }`}
        >
          {shortSkillName(name)}
        </span>
      </button>
    );
  };

  return (
    <section
      id="skills"
      aria-labelledby="skills-section-heading"
      className="animate-bio-secondary w-full bg-[#0a0509] px-6 pt-8 pb-28 sm:px-12 sm:pt-10 sm:pb-32 md:px-20 lg:px-28 xl:px-36 2xl:px-44"
    >
      <h2
        id="skills-section-heading"
        className="text-[26px] font-semibold tracking-[-0.02em] text-zinc-50 sm:text-[30px]"
      >
        Skills
      </h2>

      {/* Desktop staggered logos above and below the reverse wavy arrow */}
      <div ref={waveBoxRef} className="relative mt-14 hidden select-none md:block">
        {/* Subtle SVG mask sheen + illuminated wave curve revealed around pointer */}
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
            maskSize: "var(--tms, 260px) var(--tms, 260px)",
            WebkitMaskSize: "var(--tms, 260px) var(--tms, 260px)",
            maskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 260px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 260px) / 2))",
            WebkitMaskPosition:
              "calc(var(--tmx, -999px) - (var(--tms, 260px) / 2)) calc(var(--tmy, -999px) - (var(--tms, 260px) / 2))",
            background:
              "radial-gradient(circle 140px at var(--tmx, -999px) var(--tmy, -999px), rgba(244, 114, 182, 0.07) 0%, transparent 72%)",
          }}
        >
          <div className="flex h-full w-full items-center">
            <div className="relative h-16 w-full">
              <svg
                viewBox="0 0 1000 90"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <line
                  x1="42"
                  y1="46"
                  x2="960"
                  y2="46"
                  stroke="rgba(249, 168, 212, 0.18)"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={REVERSE_WAVE_PATH}
                  fill="none"
                  stroke="rgba(252, 231, 243, 0.95)"
                  strokeWidth="2.25"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                className="absolute top-[51%] left-[4.2%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-100"
              >
                <path
                  d="M12 3.5L4.5 8L12 12.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Top staggered logo row (12 items interleaved over 13 bottom items) */}
        <div className="relative z-10 flex items-center justify-between px-[5%]">
          {TOP_ROW_SKILLS.map((name) => renderLogoButton(name, "above"))}
        </div>

        {/* Center monochrome reverse wavy curve (no checkpoint circles) */}
        <div className="relative h-16 w-full">
          <svg
            viewBox="0 0 1000 90"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none h-full w-full"
          >
            <path
              d={REVERSE_WAVE_PATH}
              fill="none"
              stroke="rgba(249, 168, 212, 0.45)"
              strokeWidth="1.85"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Left-pointing crisp non-stretched chevron */}
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute top-[51%] left-[4.2%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-zinc-400"
          >
            <path
              d="M12 3.5L4.5 8L12 12.5"
              stroke="currentColor"
              strokeWidth="1.85"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Bottom staggered logo row (13 items spanning slightly wider edges) */}
        <div className="relative z-10 flex items-center justify-between px-[1%]">
          {BOTTOM_ROW_SKILLS.map((name) => renderLogoButton(name, "below"))}
        </div>
      </div>

      {/* Mobile clean open logo grid */}
      <div className="mt-8 grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-5 md:hidden">
        {[...TOP_ROW_SKILLS, ...BOTTOM_ROW_SKILLS].map((name) => (
          <div
            key={name}
            className="flex flex-col items-center gap-1.5 py-2 text-zinc-300"
          >
            <SkillIcon name={name} className="h-6 w-6 shrink-0" />
            <span className="text-[11px] font-medium">
              {shortSkillName(name)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
