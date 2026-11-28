import { PROFILE_LINKS } from "@/data/profile";

/**
 * Canonical site settings used by metadata, sitemap, robots, JSON-LD and the
 * social preview image. Set NEXT_PUBLIC_SITE_URL in Vercel to the live domain.
 */
export const SITE = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://bhaavyasura.vercel.app").replace(/\/$/, ""),
  name: "Bhaavya Sura",
  shortName: "Bhaavya",
  title: "Bhaavya Sura | Full Stack Developer, ML & DevOps",
  description:
    "Bhaavya Sura is a full stack developer and Computer Science student at SRM University-AP building real-time WebRTC apps, machine learning systems and LLM-powered recommenders, with a growing focus on DevOps.",
  keywords: [
    "Bhaavya Sura",
    "Bhaavya",
    "software engineer portfolio",
    "full stack developer",
    "WebRTC",
    "DevOps",
    "Go developer",
    "distributed systems",
    "Kafka",
    "recommender systems",
    "LLM agents",
    "machine learning",
    "end-to-end encryption",
    "SRM University-AP",
  ],
  locale: "en_IN",
  themeColor: "#0a0509",
  sameAs: [PROFILE_LINKS.githubUrl, ...(PROFILE_LINKS.linkedinUrl ? [PROFILE_LINKS.linkedinUrl] : [])],
} as const;
