"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AvatarBadge3D } from "@/components/AvatarBadge3D";
import { AvatarIllustration } from "@/components/AvatarIllustration";
import { ExperienceTimeline } from "@/components/ExperienceTimeline";
import { HighlightPill } from "@/components/HighlightPill";
import { SiteHeader } from "@/components/SiteHeader";
import { SkillsSection } from "@/components/SkillsSection";
import { WorkSection } from "@/components/WorkSection";
import { SiteFooter } from "@/components/SiteFooter";

type Stage = "intro" | "main";

const INTRO_HOLD_MS = 2350;
const GREETING_EXIT_MS = 280;
const AVATAR_GLIDE_MS = 780;

let hasCompletedIntroInTab = false;

/**
 * Orchestrates the initial centered "Hi, I'm Bhaavya Sura" greeting splash
 * and smoothly morphs the same 3D avatar medallion into the main bio view after ~2.5s.
 */
export function HomeStage() {
  const [stage, setStage] = useState<Stage>(() =>
    hasCompletedIntroInTab ? "main" : "intro",
  );
  const [exitingGreeting, setExitingGreeting] = useState(false);

  const avatarSlotRef = useRef<HTMLDivElement>(null);
  const firstRectRef = useRef<DOMRect | null>(null);

  useEffect(() => {
    if (stage === "main") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      const reducedTimer = window.setTimeout(() => {
        hasCompletedIntroInTab = true;
        setStage("main");
      }, 0);
      return () => window.clearTimeout(reducedTimer);
    }

    let transitionTimer = 0;
    const holdTimer = window.setTimeout(() => {
      setExitingGreeting(true);

      transitionTimer = window.setTimeout(() => {
        firstRectRef.current =
          avatarSlotRef.current?.getBoundingClientRect() ?? null;
        hasCompletedIntroInTab = true;
        setStage("main");
      }, GREETING_EXIT_MS);
    }, INTRO_HOLD_MS);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(transitionTimer);
    };
  }, [stage]);

  useLayoutEffect(() => {
    if (stage !== "main") return;

    const slot = avatarSlotRef.current;
    const firstRect = firstRectRef.current;
    firstRectRef.current = null;

    if (!slot || !firstRect) return;

    const lastRect = slot.getBoundingClientRect();
    const dx = firstRect.left - lastRect.left;
    const dy = firstRect.top - lastRect.top;

    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

    slot.style.transition = "none";
    slot.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;

    // Commit inverted starting offset before animating to resting position
    void slot.getBoundingClientRect();

    let rafId = 0;
    let cleanupTimer = 0;

    rafId = window.requestAnimationFrame(() => {
      slot.style.transition = `transform ${AVATAR_GLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      slot.style.transform = "translate3d(0, 0, 0)";

      cleanupTimer = window.setTimeout(() => {
        slot.style.transition = "";
        slot.style.transform = "";
      }, AVATAR_GLIDE_MS + 40);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(cleanupTimer);
      slot.style.transition = "";
      slot.style.transform = "";
    };
  }, [stage]);

  const isMain = stage === "main";

  return (
    <>
      <SiteHeader visible={isMain} />

      <main
        className={`flex w-full flex-1 flex-col ${
          isMain
            ? ""
            : "items-center justify-center px-6 pt-4 pb-20 sm:px-10"
        }`}
      >
        <div
          className={
            isMain
              ? "flex min-h-[calc(100svh-4.5rem)] w-full items-center px-6 pt-12 sm:min-h-[calc(100svh-5.25rem)] lg:min-h-[calc(100svh-5.5rem)] pb-10 sm:px-12 sm:pt-16 sm:pb-14 md:px-20 lg:px-28 lg:pt-20 lg:pb-16 xl:px-36 2xl:px-44"
              : "flex w-full items-center justify-center"
          }
        >
          <section
            aria-label={isMain ? "About Bhaavya Sura" : "Introduction"}
            className={
              isMain
                ? "flex w-full flex-col items-center justify-between gap-12 md:flex-row md:items-center md:gap-14 lg:gap-16 xl:gap-24"
                : "flex flex-col items-center gap-7 text-center sm:flex-row sm:gap-9 sm:text-left lg:gap-11 xl:gap-12"
            }
          >
            {/* Stable slot at child index 0 keeps AvatarBadge3D mounted cleanly during transition */}
            <div
              ref={avatarSlotRef}
              className={`shrink-0 will-change-transform ${
                isMain ? "md:order-2" : ""
              }`}
            >
              <AvatarBadge3D>
                <AvatarIllustration />
              </AvatarBadge3D>
            </div>

            {isMain ? (
              <div className="max-w-[680px] space-y-8 text-left text-[16.5px] font-medium leading-[1.95] tracking-[-0.015em] text-zinc-200 sm:text-[18px] sm:leading-[1.92] md:order-1 lg:max-w-[720px] lg:text-[19px] lg:leading-[1.92] xl:max-w-[740px] xl:text-[20.5px] xl:leading-[1.92]">
                <h1 className="sr-only">Bhaavya Sura, Full Stack Developer working on Machine Learning, WebRTC and DevOps</h1>

                <p className="animate-bio-primary">
                  Hi, I&rsquo;m{" "}
                  <span className="font-semibold text-zinc-50">
                    Bhaavya Sura
                  </span>
                  . I&rsquo;m a{" "}
                  <HighlightPill tone="pink">full stack developer</HighlightPill>{" "}
                  studying Computer Science at SRM University-AP. I&rsquo;ve built a
                  chat app where the server never sees your messages, a{" "}
                  <HighlightPill tone="fuchsia">WebRTC</HighlightPill> video calling
                  platform, and a model that predicts traffic jams from CCTV footage.
                </p>

                <p className="animate-bio-secondary">
                  These days I&rsquo;m working on{" "}
                  <HighlightPill tone="violet">machine learning</HighlightPill>{" "}
                  for recommendations and learning{" "}
                  <HighlightPill tone="rose">DevOps</HighlightPill>: Docker, CI/CD,
                  and keeping things running in production.
                </p>
              </div>
            ) : (
              <h1
                className={`font-display text-[28px] min-[375px]:text-[32px] font-normal leading-[1.12] tracking-[-0.03em] text-zinc-400 transition-all duration-300 ease-out sm:text-[32px] md:text-[38px] lg:text-[42px] xl:text-[50px] ${
                  exitingGreeting
                    ? "-translate-y-1.5 opacity-0"
                    : "translate-y-0 opacity-100"
                }`}
              >
                <span className="animate-text-prefix">Hi, I&rsquo;m</span>{" "}
                <span className="whitespace-nowrap">
                  <strong className="animate-text-name font-semibold text-zinc-50">
                    Bhaavya Sura
                  </strong>{" "}
                  <span aria-hidden="true" className="animate-wave-pop">
                    <span className="animate-wave-hand cursor-default">👋</span>
                  </span>
                </span>
              </h1>
            )}
          </section>
        </div>

        {isMain && <ExperienceTimeline />}
        {isMain && <SkillsSection />}
        {isMain && <WorkSection />}
      </main>

      {isMain && <SiteFooter />}
    </>
  );
}
