import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { PROFILE_LINKS } from "@/data/profile";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Engineering notes by Bhaavya Sura on WebRTC, sandboxed code execution, traffic prediction with YOLOv8 and end-to-end encryption in the browser. First posts coming soon.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Blog | Bhaavya Sura",
    description:
      "Engineering notes on WebRTC, sandboxed code execution, traffic prediction with YOLOv8 and browser-side encryption.",
  },
};

const DRAFTS: readonly {
  title: string;
  tag: string;
  status: "Drafting" | "Planned";
  /** Solid card colour and the dark ink used on it. */
  paper: string;
  ink: string;
}[] = [
  { title: "How WebRTC Calls Actually Connect", tag: "WebRTC", status: "Drafting", paper: "#fbcfe8", ink: "#500724" },
  { title: "Predicting Traffic Jams from CCTV", tag: "ML", status: "Planned", paper: "#e9d5ff", ink: "#3b0764" },
  { title: "Running Untrusted Code Safely", tag: "DevOps", status: "Planned", paper: "#fecdd3", ink: "#4c0519" },
  { title: "Encryption Keys That Never Leave the Browser", tag: "Security", status: "Planned", paper: "#f5d0fe", ink: "#4a044e" },
];

/** Ink at a given strength, mixed over the card colour. */
const inkMix = (ink: string, pct: number) => `color-mix(in srgb, ${ink} ${pct}%, transparent)`;

/** Fan geometry for the draft stack, back card first. */
const FAN = [
  { rotate: -9, x: -34, y: 30 },
  { rotate: -3, x: -10, y: 14 },
  { rotate: 4, x: 14, y: 4 },
  { rotate: 0, x: 0, y: -10 },
] as const;

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main className="relative flex w-full flex-1 flex-col overflow-hidden px-6 pt-10 pb-24 sm:px-12 md:px-20 lg:px-28 xl:px-36 2xl:px-44">
        <div className="grid flex-1 grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          {/* Copy */}
          <section className="min-w-0 max-w-[620px]">
            <p className="inline-flex items-center gap-2.5 rounded-full border border-pink-200/10 bg-[#140a12] px-4 py-1.5 text-[12px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
              <span className="blog-pulse relative h-2 w-2 rounded-full bg-pink-400" />
              Writing in progress
            </p>

            <h1 className="mt-8 font-display text-[52px] leading-[0.95] font-bold tracking-[-0.045em] text-zinc-50 sm:text-[72px] lg:text-[88px]">
              Notes are
              <br />
              <span className="font-serif text-[1.08em] font-normal tracking-[-0.02em] text-pink-200 italic">
                still brewing.
              </span>
            </h1>

            <p className="mt-7 max-w-[520px] text-[17px] leading-[1.7] text-zinc-400 sm:text-[18.5px]">
              I&rsquo;m writing up what I learned building my projects: how WebRTC
              calls find each other, predicting traffic from CCTV footage, running
              untrusted code in Docker sandboxes, and keeping encryption keys in the
              browser. First posts land soon.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={PROFILE_LINKS.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-pink-100 px-6 py-3 text-[14.5px] font-semibold text-[#2a0a1c] transition-transform duration-200 hover:-translate-y-0.5"
              >
                Follow on GitHub
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M3 9L9 3M9 3H4.5M9 3V7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-pink-200/[0.14] px-6 py-3 text-[14.5px] font-semibold text-zinc-300 transition-colors hover:border-pink-200/30 hover:text-zinc-50"
              >
                &larr; Back home
              </Link>
            </div>
          </section>

          {/* Fanned stack of draft cards */}
          <section
            aria-label="Upcoming posts"
            className="relative mx-auto h-[400px] w-full max-w-[460px] sm:h-[440px] lg:mx-0 lg:max-w-[500px]"
          >
            <div className="blog-float absolute inset-0">
              {[...DRAFTS].reverse().map((draft, i) => {
                const fan = FAN[i];
                return (
                  <article
                    key={draft.title}
                    className="absolute inset-x-6 top-12 rounded-[22px] border p-7 sm:inset-x-8"
                    style={{
                      transform: `translate(${fan.x}px, ${fan.y}px) rotate(${fan.rotate}deg)`,
                      zIndex: i,
                      backgroundColor: draft.paper,
                      borderColor: inkMix(draft.ink, 16),
                      color: draft.ink,
                      boxShadow: [
                        "inset 0 1.5px 0 rgba(255,255,255,0.4)",
                        `0 3px 0 ${inkMix(draft.ink, 28)}`,
                        "0 26px 50px -24px rgba(0,0,0,0.85)",
                      ].join(", "),
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="rounded-md px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase"
                        style={{ backgroundColor: inkMix(draft.ink, 10), color: inkMix(draft.ink, 85) }}
                      >
                        {draft.tag}
                      </span>
                      <span
                        className="flex items-center gap-1.5 font-mono text-[12px] font-medium"
                        style={{ color: inkMix(draft.ink, 70) }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: inkMix(draft.ink, draft.status === "Drafting" ? 90 : 40) }}
                        />
                        {draft.status}
                      </span>
                    </div>

                    <h2 className="mt-6 font-display text-[24px] leading-tight font-bold tracking-[-0.03em] sm:text-[26px]">
                      {draft.title}
                    </h2>

                    {/* Placeholder text lines */}
                    <div aria-hidden="true" className="mt-6 space-y-2.5">
                      <span className="block h-2 w-full rounded-full" style={{ backgroundColor: inkMix(draft.ink, 12) }} />
                      <span className="block h-2 w-[88%] rounded-full" style={{ backgroundColor: inkMix(draft.ink, 12) }} />
                      <span className="block h-2 w-[64%] rounded-full" style={{ backgroundColor: inkMix(draft.ink, 12) }} />
                    </div>

                    <p className="mt-7 font-serif text-[16px] italic" style={{ color: inkMix(draft.ink, 65) }}>
                      Coming soon
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
