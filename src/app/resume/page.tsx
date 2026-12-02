import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PrintButton } from "@/components/PrintButton";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { JOURNEY_MILESTONES, PROFILE_LINKS, SKILL_GROUPS, WORK_PROJECTS } from "@/data/profile";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Resume",
  description: `Resume of ${SITE.name}: education at SRM University-AP, Machine Learning Intern at HCLTech, projects and skills.`,
  alternates: { canonical: "/resume" },
  openGraph: { type: "profile", url: "/resume", title: `Resume | ${SITE.name}` },
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="border-b border-pink-900/15 pb-2 text-[12px] font-bold tracking-[0.24em] text-pink-900/70 uppercase">
      {children}
    </h2>
  );
}

/**
 * Resume. Redirects to the hosted file once PROFILE_LINKS.resumeUrl is set;
 * until then it renders a printable resume built from the portfolio data.
 */
export default function ResumePage() {
  if (PROFILE_LINKS.resumeUrl) redirect(PROFILE_LINKS.resumeUrl);

  const education = JOURNEY_MILESTONES.filter((m) => m.emblem === "university");
  const experience = JOURNEY_MILESTONES.filter((m) => m.emblem !== "university");

  return (
    <>
      <SiteHeader />
      <main className="relative w-full flex-1 px-4 pt-6 pb-24 sm:px-8">
        <div className="resume-actions mx-auto mb-6 flex max-w-[860px] items-center justify-between gap-4">
          <p className="text-[13px] font-semibold tracking-[0.24em] text-zinc-500 uppercase">Resume</p>
          <PrintButton />
        </div>

        <article className="resume-sheet mx-auto max-w-[860px] rounded-[24px] border border-pink-200/20 bg-[#fffafc] px-7 py-10 text-[#2a0a1c] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] sm:px-12 sm:py-12">
          {/* Header */}
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-display text-[38px] leading-none font-bold tracking-[-0.04em] sm:text-[46px]">{SITE.name}</h1>
              <p className="mt-2 text-[16px] font-medium text-pink-900/75">
                Full Stack Developer &middot; Machine Learning &middot; WebRTC &middot; DevOps
              </p>
            </div>
            <ul className="space-y-1 text-[14px] text-[#2a0a1c]/80 sm:text-right">
              <li>
                <a href={PROFILE_LINKS.githubUrl} className="underline decoration-pink-300 underline-offset-2">
                  {PROFILE_LINKS.githubLabel}
                </a>
              </li>
              {PROFILE_LINKS.linkedinUrl ? (
                <li>
                  <a href={PROFILE_LINKS.linkedinUrl} className="underline decoration-pink-300 underline-offset-2">
                    linkedin.com/in/bhaavya-sura
                  </a>
                </li>
              ) : null}
              <li>
                <a href={SITE.url} className="underline decoration-pink-300 underline-offset-2">
                  {SITE.url.replace(/^https?:\/\//, "")}
                </a>
              </li>
              {PROFILE_LINKS.email ? <li>{PROFILE_LINKS.email}</li> : null}
            </ul>
          </header>

          <section className="mt-9">
            <SectionTitle>Education</SectionTitle>
            {education.map((m) => (
              <div key={m.id} className="mt-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <div>
                  <h3 className="text-[17px] font-bold">{m.title}</h3>
                  <p className="text-[15px] text-[#2a0a1c]/80">
                    {m.role}
                    {m.cgpa ? (
                      <span className="font-semibold text-[#2a0a1c]"> &middot; CGPA {m.cgpa}</span>
                    ) : null}
                  </p>
                </div>
                <p className="font-mono text-[13px] text-[#2a0a1c]/60">{m.period}</p>
              </div>
            ))}
          </section>

          <section className="mt-9">
            <SectionTitle>Experience</SectionTitle>
            {experience.map((m) => (
              <div key={m.id} className="mt-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-[17px] font-bold">
                    {m.role} <span className="font-medium text-[#2a0a1c]/70">&middot; {m.title}</span>
                  </h3>
                  <p className="font-mono text-[13px] text-[#2a0a1c]/60">{m.period}</p>
                </div>
                <p className="mt-1.5 text-[15px] leading-[1.6] text-[#2a0a1c]/80">{m.summary}</p>
              </div>
            ))}
          </section>

          <section className="mt-9">
            <SectionTitle>Projects</SectionTitle>
            <ul className="mt-4 space-y-5">
              {WORK_PROJECTS.map((p) => (
                <li key={p.id}>
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h3 className="text-[17px] font-bold">
                      {p.url ? (
                        <a href={p.url} className="hover:underline">
                          {p.name}
                        </a>
                      ) : (
                        p.name
                      )}{" "}
                      <span className="font-medium text-[#2a0a1c]/70">&middot; {p.kind}</span>
                    </h3>
                  </div>
                  <p className="mt-1 text-[15px] leading-[1.6] text-[#2a0a1c]/80">{p.blurb}</p>
                  <p className="mt-1.5 font-mono text-[12.5px] text-pink-900/70">{p.stack.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-9">
            <SectionTitle>Skills</SectionTitle>
            <dl className="mt-4 grid gap-2.5">
              {SKILL_GROUPS.map((g) => (
                <div key={g.category} className="grid gap-1 sm:grid-cols-[130px_1fr]">
                  <dt className="text-[14px] font-bold">{g.category}</dt>
                  <dd className="text-[14.5px] text-[#2a0a1c]/80">{g.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
