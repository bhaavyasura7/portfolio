"use client";

import { useEffect, useRef } from "react";
import { GithubIcon, LinkedinIcon } from "@/components/CpLogos";
import { PROFILE_LINKS } from "@/data/profile";

/** Opens a Gmail compose window — works without a desktop mail app (mailto: often does nothing). */
const EMAIL_HREF = PROFILE_LINKS.email
  ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PROFILE_LINKS.email)}`
  : "";

type Social = { label: string; href: string; icon: React.ReactNode; color: string; external: boolean };

const SOCIALS: Social[] = [
  { label: "GitHub", href: PROFILE_LINKS.githubUrl, icon: <GithubIcon className="h-[22px] w-[22px]" />, color: "#ffffff", external: true },
  ...(PROFILE_LINKS.linkedinUrl
    ? [{ label: "LinkedIn", href: PROFILE_LINKS.linkedinUrl, icon: <LinkedinIcon className="h-5 w-5" />, color: "#0A66C2", external: true }]
    : []),
  ...(EMAIL_HREF ? [{ label: "Email", href: EMAIL_HREF, icon: <MailIcon />, color: "#fbcfe8", external: true }] : []),
  ...(PROFILE_LINKS.resumeUrl
    ? [{ label: "Resume", href: PROFILE_LINKS.resumeUrl, icon: <FileIcon />, color: "#fbcfe8", external: true }]
    : []),
];

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-[22px] w-[22px]" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className={className}>
      <path d="M3 9L9 3M9 3H4.5M9 3V7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Feathered circle (opaque centre, soft edge) used to reveal the filled wordmark. */
const SPOT_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='b' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='16'/></filter><circle cx='100' cy='100' r='58' filter='url(#b)'/></svg>",
)}")`;

const WORD = "Bhaavya";

function Letters() {
  return (
    <>
      {WORD.split("").map((ch, i) => (
        <span key={i} className="wm-letter" style={{ transitionDelay: `${i * 70}ms` }}>
          {ch}
        </span>
      ))}
    </>
  );
}

/**
 * Giant outlined "Bhaavya". A solid copy is revealed inside a soft spotlight that
 * follows the pointer; letters rise in when the footer scrolls into view.
 */
function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.setAttribute("data-in", "");
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  const textClass =
    "block px-4 text-center font-display text-[23vw] leading-[0.82] font-bold tracking-[-0.06em] whitespace-nowrap";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      onPointerMove={move}
      onPointerEnter={move}
      className="wm-wrap relative mt-16 overflow-hidden select-none sm:mt-20"
      style={{ "--spot": SPOT_MASK } as React.CSSProperties}
    >
      <span className={`${textClass} wm-outline`}>
        <Letters />
      </span>
      <span className={`${textClass} wm-fill absolute inset-0`}>
        <Letters />
      </span>
    </div>
  );
}

/**
 * Site footer: contact call-to-action, brand icon links, a giant name wordmark and a
 * copyright line.
 */
export function SiteFooter() {
  return (
    <footer id="contact" className="relative w-full overflow-hidden border-t border-white/[0.07] bg-[#0a0509]">
      <div className="px-6 pt-24 sm:px-12 sm:pt-28 md:px-20 lg:px-28 xl:px-36 2xl:px-44">
        {/* Call to action */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.3em] text-zinc-500 uppercase lg:text-[12px]">
              Get in touch
            </p>
            <h2 className="mt-5 max-w-[760px] font-display text-[40px] leading-[0.98] font-bold tracking-[-0.04em] text-zinc-50 sm:text-[56px] lg:text-[68px]">
              Let&rsquo;s build something{" "}
              <span className="font-serif font-normal tracking-[-0.02em] text-pink-200 italic">that holds up.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={EMAIL_HREF || PROFILE_LINKS.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-pink-100 px-6 py-3.5 text-[15px] font-semibold text-[#3a0a24] transition-transform duration-200 hover:-translate-y-0.5"
            >
              {PROFILE_LINKS.email || PROFILE_LINKS.githubLabel}
              <Arrow className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Social icons in their brand colours */}
        <div className="mt-20 border-t border-white/[0.07] pt-12">
          <ul className="flex flex-wrap gap-3">
            {SOCIALS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  aria-label={item.label}
                  title={item.label}
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.04] transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.08]"
                  style={{ color: item.color }}
                >
                  {item.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Giant wordmark */}
      <Wordmark />

      {/* Bottom bar */}
      <div className="px-6 py-8 text-center text-[13px] text-zinc-500 sm:px-12 md:px-20 lg:px-28 xl:px-36 2xl:px-44">
        <p>&copy; 2026 Bhaavya Sura. All rights reserved.</p>
      </div>
    </footer>
  );
}
