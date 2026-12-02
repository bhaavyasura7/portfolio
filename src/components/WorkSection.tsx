"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PROFILE_LINKS, WORK_PROJECTS, type WorkProject } from "@/data/profile";
import { playFlipSound } from "@/lib/flipAudio";

/** Punched hole in the card's top-left corner: the cord threads through it and cards pivot on it. */
const HOLE = { x: 34, y: 34, size: 18 } as const;

/** Cord overlay: padding outside the card's top-left corner, and box size. */
const CORD_PAD = 60;
const CORD_BOX = 130;
const hx = HOLE.x + CORD_PAD;
const hy = HOLE.y + CORD_PAD;

/** Knot position (outside the card's top-left corner) in cord-SVG space. */
const KNOT = { x: CORD_PAD - 24, y: CORD_PAD - 22 } as const;

/** Two strands leave the hole, wrap the corner and meet at the knot. */
const CORD_STRANDS = [
  `M ${hx + 1} ${hy - 3} C ${hx} ${hy - 22}, ${KNOT.x + 16} ${KNOT.y - 8}, ${KNOT.x + 3} ${KNOT.y - 1}`,
  `M ${hx - 3} ${hy + 1} C ${hx - 22} ${hy}, ${KNOT.x - 8} ${KNOT.y + 16}, ${KNOT.x - 1} ${KNOT.y + 3}`,
] as const;

/** Loose tails hanging from the knot, each ending in a whipped, frayed tip. */
const CORD_TAILS = [
  {
    d: `M ${KNOT.x - 3} ${KNOT.y + 2} C ${KNOT.x - 13} ${KNOT.y + 36}, ${KNOT.x - 7} ${KNOT.y + 66}, ${KNOT.x - 15} ${KNOT.y + 94}`,
    band: [KNOT.x - 14.2, KNOT.y + 90] as const,
    end: [KNOT.x - 15, KNOT.y + 94] as const,
    fray: [[-5, 9], [-1, 11], [3, 10]] as const,
  },
  {
    d: `M ${KNOT.x + 3} ${KNOT.y + 4} C ${KNOT.x + 5} ${KNOT.y + 40}, ${KNOT.x - 1} ${KNOT.y + 72}, ${KNOT.x + 7} ${KNOT.y + 106}`,
    band: [KNOT.x + 6.2, KNOT.y + 102] as const,
    end: [KNOT.x + 7, KNOT.y + 106] as const,
    fray: [[-3, 10], [1, 11], [5, 9]] as const,
  },
] as const;

/** One length of two-ply rope: outline, body, twist marks and a soft highlight. */
function Rope({ d }: { d: string }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#09090b" strokeWidth={7} />
      <path d={d} stroke="#f2a7c6" strokeWidth={4.6} />
      <path d={d} stroke="#a8466f" strokeWidth={4.6} strokeDasharray="1.6 3.4" />
      <path
        d={d}
        stroke="#ffe4ef"
        strokeWidth={1.1}
        strokeDasharray="2.2 2.8"
        strokeDashoffset={1.2}
        opacity={0.75}
        transform="translate(-0.9 -0.9)"
      />
    </g>
  );
}

/** How far the outgoing card swings down around the cord before it fades. */
const SWING_OUT_DEG = 105;
/** Fraction of the swing after which the outgoing card starts fading. */
const FADE_START = 0.7;
/** Scroll-to-animation smoothing (0–1, higher = snappier). */
const SMOOTHING = 0.08;
/** Scroll distance per card (in svh). Higher = less sensitive transitions. */
const SCROLL_PER_CARD_SVH = 130;


/** Set on <html> while the Work section is on screen; globals.css switches to the light theme. */
const WORK_THEME_ATTR = "data-work-theme";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mql = window.matchMedia(REDUCED_MOTION_QUERY);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

/**
 * "Work" section styled as a swatch book: every project card shares the same
 * corner hole and is bound by one ring. The section pins while you scroll and
 * the cards fan open around the ring one at a time.
 */
export function WorkSection() {
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const count = WORK_PROJECTS.length;

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastActive = -1;
    let lastFlipping = -1; // index of the card currently mid-flip, -1 when at rest
    let current = -1; // smoothed animation position, -1 = not initialised

    const targetFromScroll = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      // Small dwell at both ends so the first and last card rest flat for a bit
      return Math.min(
        count - 1,
        Math.max(0, progress * (count - 1 + 0.6) - 0.3),
      );
    };

    const render = (raw: number) => {
      // Each card holds still for part of its scroll range before transitioning
      const base = Math.floor(raw);
      const t = base + Math.min(1, Math.max(0, (raw - base - 0.2) / 0.6));

      // Flip sound: fire once when a card starts swinging (either scroll direction)
      const frac = t - Math.floor(t);
      const flipping = frac > 0.04 && frac < 0.96 ? Math.floor(t) : -1;
      if (flipping !== -1 && flipping !== lastFlipping) playFlipSound();
      lastFlipping = flipping;

      for (let i = 0; i < count; i++) {
        const card = cardRefs.current[i];
        if (!card) continue;

        const d = t - i; // >0: leaving, 0: active, -1..0: next, waiting underneath
        let angle = 0;
        let opacity = 0;
        let scale = 1;

        if (d >= 0 && d < 1) {
          // Outgoing card stays solid and swings down off the stack, then fades
          angle = easeInOut(d) * SWING_OUT_DEG;
          opacity = d < FADE_START ? 1 : 1 - (d - FADE_START) / (1 - FADE_START);
        } else if (d < 0 && d > -1) {
          // Next card sits fully opaque underneath, settling up as it's revealed
          opacity = 1;
          scale = 0.97 + 0.03 * (1 + d);
        }

        card.style.transform = `rotate(${angle.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.visibility = opacity <= 0.001 ? "hidden" : "visible";
        card.style.zIndex = String(100 - i);
      }

      const active = Math.min(count - 1, Math.max(0, Math.round(t)));
      if (active !== lastActive) {
        lastActive = active;
        setActiveIndex(active);
      }
    };

    const tick = () => {
      rafId = 0;
      const target = targetFromScroll();
      current = current < 0 ? target : current + (target - current) * SMOOTHING;
      if (Math.abs(target - current) < 0.0005) current = target;
      render(current);
      // Keep easing toward the scroll position until it settles
      if (current !== target) rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(tick);
    };

    // --- Snap: never leave a card stuck half-flipped when scrolling stops ---
    let idleTimer = 0;
    let snapUntil = 0; // ignore idle snaps while our own smooth scroll runs
    let lastY = window.scrollY;
    let direction = 1; // 1 = scrolling down, -1 = up

    const snapToRest = () => {
      if (performance.now() < snapUntil) return;
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = rect.height - vh;
      // Only while the stage is pinned
      if (scrollable <= 0 || rect.top > 0 || rect.bottom < vh) return;

      const raw = targetFromScroll();
      const base = Math.floor(raw);
      const frac = raw - base;
      // Rest plateaus sit at raw ∈ [k - 0.2, k + 0.2]; anything else is mid-flip
      if (frac <= 0.2 || frac >= 0.8) return;

      const t = (frac - 0.2) / 0.6; // 0..1 through the flip
      // Finish the flip in the scroll direction once it's a quarter of the way through
      const restIndex =
        direction > 0 ? (t > 0.25 ? base + 1 : base) : t < 0.75 ? base : base + 1;
      const progress = (restIndex + 0.3) / (count - 1 + 0.6);
      const targetY = window.scrollY + rect.top + progress * scrollable;

      snapUntil = performance.now() + 900;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (y !== lastY) direction = y > lastY ? 1 : -1;
      lastY = y;
      schedule();
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(snapToRest, 160);
    };

    // --- One card per gesture: scrolling stays native and smooth, but a single flick
    // (including trackpad / touch momentum) stops at the next card instead of skipping past it.
    const GESTURE_GAP_MS = 200; // a pause this long between scroll events starts a new gesture

    /** Scroll offset at which card `k` rests flat. */
    const restScrollY = (k: number) => {
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      return window.scrollY + rect.top + ((k + 0.3) / (count - 1 + 0.6)) * scrollable;
    };

    /** Where the current gesture must stop, or null when it may scroll freely. */
    let gesture: { dir: number; stopY: number | null; lastAt: number } | null = null;

    const beginOrContinue = (dir: number, now: number) => {
      if (gesture && gesture.dir === dir && now - gesture.lastAt < GESTURE_GAP_MS) {
        gesture.lastAt = now;
        return gesture;
      }
      const rect = track.getBoundingClientRect();
      const vh = window.innerHeight;
      let target: number | null = null;
      if (rect.top > 1) {
        // Above the stage: a downward flick stops on the first card
        target = dir > 0 ? 0 : null;
      } else if (rect.bottom < vh - 1) {
        // Below the stage: an upward flick stops on the last card
        target = dir < 0 ? count - 1 : null;
      } else {
        const raw = targetFromScroll();
        target = dir > 0 ? Math.floor(raw + 0.001) + 1 : Math.ceil(raw - 0.001) - 1;
        if (target < 0 || target > count - 1) target = null; // past the first/last card: leave
      }
      gesture = { dir, stopY: target === null ? null : restScrollY(target), lastAt: now };
      return gesture;
    };

    /** True once scroll offset `y` is at or past the gesture's stop. */
    const pastStop = (g: NonNullable<typeof gesture>, y: number) =>
      g.stopY !== null && (g.dir > 0 ? y >= g.stopY : y <= g.stopY);

    const holdAtStop = (g: NonNullable<typeof gesture>) => {
      if (g.stopY === null) return;
      snapUntil = performance.now() + 300;
      if (Math.abs(window.scrollY - g.stopY) > 0.5) {
        window.scrollTo({ top: g.stopY, behavior: "instant" });
      }
    };

    let lastInputWasTouch = false;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 0.5) return; // pinch-zoom / horizontal swipes
      lastInputWasTouch = false;
      const g = beginOrContinue(e.deltaY > 0 ? 1 : -1, performance.now());
      if (pastStop(g, window.scrollY + e.deltaY)) {
        e.preventDefault();
        holdAtStop(g);
      }
    };

    // Touch: let the finger scroll natively, and clamp momentum at the next card
    let touching = false;
    let touchLastY = 0;

    const onTouchStart = () => {
      touching = true;
      lastInputWasTouch = true;
      touchLastY = window.scrollY;
      gesture = null;
    };

    const onTouchEnd = () => {
      touching = false;
    };

    const clampTouchScroll = () => {
      const y = window.scrollY;
      const now = performance.now();
      const fromTouch =
        lastInputWasTouch && (touching || (gesture !== null && now - gesture.lastAt < GESTURE_GAP_MS));
      if (!fromTouch || y === touchLastY) {
        touchLastY = y;
        return;
      }
      const g = beginOrContinue(y > touchLastY ? 1 : -1, now);
      touchLastY = y;
      if (pastStop(g, y)) holdAtStop(g);
    };

    schedule();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("scroll", clampTouchScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("scroll", clampTouchScroll);
      window.clearTimeout(idleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [count, reducedMotion]);

  // Light theme while the Work section fills the screen; dark again above/below it
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const root = document.documentElement;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // Light once the section fills the screen; dark again as the footer scrolls into view
      const inside = rect.top < vh * 0.25 && rect.bottom > vh * 0.6;
      if (inside) root.setAttribute(WORK_THEME_ATTR, "light");
      else root.removeAttribute(WORK_THEME_ATTR);
    };
    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
      root.removeAttribute(WORK_THEME_ATTR);
    };
  }, [reducedMotion]);

  const heading = (
    <h2
      id="work-section-heading"
      className="work-theme-ink font-display text-[56px] leading-[0.9] font-bold tracking-[-0.045em] text-zinc-50 sm:text-[76px] lg:text-[96px] xl:text-[112px]"
    >
      Work
    </h2>
  );

  if (reducedMotion) {
    return (
      <section
        ref={sectionRef}
        id="work"
        aria-labelledby="work-section-heading"
        className="work-theme-bg w-full px-6 pt-8 pb-28 sm:px-12 sm:pt-10 md:px-20 lg:px-28 xl:px-36 2xl:px-44"
      >
        {heading}
        <ul className="mt-12 grid max-w-[600px] gap-8">
          {WORK_PROJECTS.map((project, i) => (
            <li key={project.id}>
              <SwatchCard project={project} index={i} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-section-heading"
      className="work-theme-bg w-full overflow-x-clip"
    >
      {/* Tall track gives scroll distance; the inner stage stays pinned */}
      <div ref={trackRef} style={{ height: `${count * SCROLL_PER_CARD_SVH + 60}svh` }}>
        <div className="sticky top-[84px] flex h-[calc(100svh-84px)] flex-col justify-center px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-24">
          {heading}

          {/* The swatch stack: all cards pivot around the shared hole */}
          <div className="flex flex-1 items-center justify-center">
          <div className="relative mt-6 mb-6 h-[min(460px,calc(100svh-280px))] w-full sm:h-[min(640px,calc(100svh-260px))] lg:mt-8 lg:mb-8 lg:h-[min(580px,calc(100svh-240px))]">
            {WORK_PROJECTS.map((project, i) => (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-hidden={i !== activeIndex}
                className="absolute inset-0 will-change-transform"
                style={{
                  transformOrigin: `${HOLE.x}px ${HOLE.y}px`,
                  zIndex: 100 - i,
                  opacity: i === 0 ? 1 : 0,
                  visibility: i === 0 ? "visible" : "hidden",
                }}
              >
                <SwatchCard project={project} index={i} />
              </div>
            ))}

            {/* Braided cord threaded through every hole and knotted outside the corner.
                The cards pivot on the hole, so the cord stays put while they swing. */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute z-[200] overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)]"
              width={CORD_BOX}
              height={CORD_BOX + 40}
              viewBox={`0 0 ${CORD_BOX} ${CORD_BOX + 40}`}
              style={{ left: -CORD_PAD, top: -CORD_PAD }}
            >
              {CORD_TAILS.map((tail) => (
                <g key={tail.d}>
                  <Rope d={tail.d} />
                  {/* Whipping band just above the frayed end */}
                  <circle cx={tail.band[0]} cy={tail.band[1]} r={3.4} fill="#7a2e52" stroke="#09090b" strokeWidth={1} />
                  <path
                    d={`M ${tail.band[0] - 3} ${tail.band[1] - 0.6} L ${tail.band[0] + 3} ${tail.band[1] + 0.6}`}
                    stroke="#a1a1aa"
                    strokeWidth={0.8}
                  />
                  {/* Frayed fibres */}
                  {tail.fray.map(([dx, dy], k) => (
                    <path
                      key={k}
                      d={`M ${tail.end[0]} ${tail.end[1]} q ${dx * 0.4} ${dy * 0.6} ${dx} ${dy}`}
                      fill="none"
                      stroke="#f9c6dc"
                      strokeWidth={0.9}
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  ))}
                </g>
              ))}

              {CORD_STRANDS.map((d) => (
                <Rope key={d} d={d} />
              ))}

              {/* Shadowed entry where the strands disappear into the hole */}
              <circle cx={hx} cy={hy} r={HOLE.size / 2 - 3} fill="#0a0509" opacity={0.6} />

              {/* Overhand knot: body plus wrapping turns */}
              <g>
                <ellipse cx={KNOT.x} cy={KNOT.y} rx={8.5} ry={7} fill="#09090b" />
                <ellipse cx={KNOT.x} cy={KNOT.y} rx={7} ry={5.6} fill="#eea0c0" />
                <path
                  d={`M ${KNOT.x - 6} ${KNOT.y - 3} C ${KNOT.x - 2} ${KNOT.y + 4}, ${KNOT.x + 3} ${KNOT.y + 4}, ${KNOT.x + 6.5} ${KNOT.y - 1}`}
                  fill="none"
                  stroke="#8a3560"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${KNOT.x - 5} ${KNOT.y + 3.5} C ${KNOT.x - 1} ${KNOT.y - 3}, ${KNOT.x + 3} ${KNOT.y - 4}, ${KNOT.x + 6} ${KNOT.y + 2}`}
                  fill="none"
                  stroke="#8a3560"
                  strokeWidth={1.4}
                  strokeLinecap="round"
                />
                <ellipse cx={KNOT.x - 2} cy={KNOT.y - 2.4} rx={2.6} ry={1.4} fill="#f4f4f5" opacity={0.7} />
              </g>
            </svg>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface SwatchCardProps {
  project: WorkProject;
  index: number;
}

function SwatchCard({ project }: SwatchCardProps) {
  const image = project.image;

  return (
    <article className="relative flex h-full w-full rounded-[28px] border border-pink-200/[0.09] bg-[#110810] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)] lg:rounded-[36px]">
      {/* Punched hole for the cord */}
      <span
        aria-hidden="true"
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-pink-300/80 bg-[#0a0509] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]"
        style={{ left: HOLE.x, top: HOLE.y, width: HOLE.size, height: HOLE.size }}
      />

      {/* Copy */}
      <div className="flex min-w-0 flex-1 flex-col justify-center px-7 py-10 sm:basis-[40%] sm:px-10 lg:px-14 lg:py-12">
        <p className="text-[11px] font-semibold tracking-[0.26em] text-pink-300/70 uppercase lg:text-[12px]">
          {project.eyebrow.join(" \u2022 ")}
        </p>
        <h3 className="mt-3 font-display text-[30px] leading-none font-bold tracking-[-0.04em] text-zinc-50 sm:text-[36px] lg:mt-4 lg:text-[42px]">
          {project.name}
        </h3>
        <p className="mt-3 max-w-[460px] text-[14.5px] leading-[1.6] text-zinc-400 sm:text-[15.5px] lg:mt-4 lg:text-[17px]">
          {project.blurb}
        </p>

        <ul className="mt-5 flex flex-wrap gap-2 lg:mt-6">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="rounded-md border border-pink-200/[0.08] bg-pink-200/[0.04] px-3 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-zinc-400 uppercase lg:px-4 lg:py-2 lg:text-[12px]"
            >
              {tech}
            </li>
          ))}
        </ul>

        <ul className="mt-5 hidden max-w-[460px] space-y-2 sm:block lg:mt-6 lg:space-y-2.5">
          {project.highlights.map((item) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-full border border-pink-200/[0.1] bg-pink-200/[0.02] px-5 py-2 text-[13.5px] font-semibold text-zinc-200 lg:py-2.5 lg:text-[14.5px]"
            >
              <ArrowIcon className="h-3 w-3 shrink-0 text-pink-300/70" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Media panel */}
      <div className="relative hidden basis-[60%] items-center p-3 sm:flex lg:p-4">
        {image ? (
          <ScreenshotPanel project={project} image={image} />
        ) : (
          <div
            className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[20px] border-[1.5px] border-pink-100/70 p-7 lg:rounded-[24px] lg:p-10"
            style={{ backgroundColor: project.mediaColor }}
          >
            <div className="flex items-start justify-between gap-6">
              <p className="text-[11px] font-semibold tracking-[0.3em] text-pink-100/70 uppercase lg:text-[12px]">
                {project.kind}
              </p>
              <span className="font-mono text-[12px] text-pink-100/50">{project.stack[0]}</span>
            </div>

            {project.stats ? (
              <dl className="grid gap-5 lg:gap-7">
                {project.stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`flex items-baseline justify-between gap-6 ${i > 0 ? "border-t border-pink-100/20 pt-5 lg:pt-7" : ""}`}
                  >
                    <dt className="order-2 max-w-[220px] text-right text-[13px] leading-snug font-medium text-pink-100/75 lg:text-[15px]">
                      {stat.label}
                    </dt>
                    <dd
                      className={`order-1 font-display leading-none font-bold tracking-[-0.045em] text-white ${
                        i === 0 ? "text-[54px] lg:text-[84px]" : "text-[30px] lg:text-[44px]"
                      }`}
                    >
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="font-display text-[56px] leading-none font-bold tracking-[-0.05em] text-white/90 lg:text-[76px]">
                {project.name}
              </p>
            )}
          </div>
        )}
      </div>

      <CardOpenLink project={project} />
    </article>
  );
}

type Screenshot = NonNullable<WorkProject["image"]>;

/**
 * Coloured panel holding the project's screenshot. Web app screenshots
 * bleed off the bottom edge; PocketPad sits in a landscape phone.
 */
function ScreenshotPanel({ project, image }: { project: WorkProject; image: Screenshot }) {
  const isPhone = project.frame === "phone";

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[20px] border-[1.5px] border-pink-100/60 lg:rounded-[24px]"
      style={{ backgroundColor: project.mediaColor }}
    >
      {/* Soft light from the top and a faint dot grid for texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(120% 70% at 50% 0%, rgba(255,228,239,0.22), transparent 60%), radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 18px 18px",
        }}
      />

      <p className="absolute top-5 left-6 z-10 text-[11px] font-semibold tracking-[0.3em] text-pink-100/75 uppercase lg:top-7 lg:left-8 lg:text-[12px]">
        {project.kind}
      </p>

      {isPhone ? (
        <div className="absolute inset-0 flex items-center justify-center px-8 pt-10 lg:px-12">
          <div className="relative w-full max-w-[640px] -rotate-[4deg] rounded-[32px] bg-[#050506] p-[9px] shadow-[0_40px_80px_-24px_rgba(0,0,0,0.85),0_0_0_2px_#3a3a40,0_0_0_3px_#1c1c20,inset_0_0_0_1px_rgba(255,255,255,0.08)] lg:rounded-[40px] lg:p-[11px]">
            {/* Side buttons: in landscape the power key sits on the top edge, action + volume on the bottom */}
            <span aria-hidden="true" className="absolute -top-[4px] left-[30%] h-[3px] w-[13%] rounded-t-full bg-[#2e2e34]" />
            <span aria-hidden="true" className="absolute -bottom-[4px] left-[13%] h-[3px] w-[4%] rounded-b-full bg-[#2e2e34]" />
            <span aria-hidden="true" className="absolute -bottom-[4px] left-[21%] h-[3px] w-[8%] rounded-b-full bg-[#2e2e34]" />
            <span aria-hidden="true" className="absolute -bottom-[4px] left-[31%] h-[3px] w-[8%] rounded-b-full bg-[#2e2e34]" />

            <div className="relative overflow-hidden rounded-[24px] lg:rounded-[30px]">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                sizes="(min-width: 1024px) 640px, 50vw"
                className="block h-auto w-full"
              />
              {/* Dynamic Island, turned sideways for landscape */}
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-[1.4%] h-[31%] w-[4.3%] -translate-y-1/2 rounded-full bg-black shadow-[0_0_0_0.5px_rgba(255,255,255,0.04)]"
              >
                <span className="absolute bottom-[14%] left-1/2 aspect-square w-[42%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#2b3550_0%,#0d1018_55%,#000_100%)]" />
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute inset-x-6 top-16 lg:inset-x-10 lg:top-[88px]">
          <div className="overflow-hidden rounded-t-[14px] bg-[#0c0a0d] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.1)] lg:rounded-t-[16px]">
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="(min-width: 1024px) 760px, 55vw"
              className="block h-auto w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3 9L9 3M9 3H4.5M9 3V7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Whole-card link to the project's live site / repo, with an "Open" pill that
 * follows the pointer while hovering.
 */
function CardOpenLink({ project }: { project: WorkProject }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const href = project.url ?? PROFILE_LINKS.githubUrl;

  const move = (e: React.PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <a
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${project.name}`}
      onPointerMove={move}
      onPointerEnter={move}
      className="group/open absolute inset-0 z-20 cursor-none rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-100"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 scale-75 items-center gap-2.5 rounded-full bg-pink-100 px-7 py-3 text-[#3a0a24] opacity-0 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.7)] transition-[opacity,scale] duration-200 ease-out group-hover/open:scale-100 group-hover/open:opacity-100"
        style={{ left: "var(--mx, 50%)", top: "var(--my, 50%)" }}
      >
        <span className="font-serif text-[26px] leading-none italic">Open</span>
        <ArrowIcon className="h-4 w-4" />
      </span>
    </a>
  );
}
