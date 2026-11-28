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
    "Bhaavya Sura is a full stack developer and Computer Science student at SRM University-AP, and a former Machine Learning Intern at HCLTech. She builds WebRTC messaging apps, a distributed coding contest platform, and computer vision models that forecast traffic congestion.",
  keywords: [
    "Bhaavya Sura",
    "Bhaavya",
    "bhaavyasura7",
    "Bhaavya Sura portfolio",
    "full stack developer",
    "machine learning engineer",
    "WebRTC developer",
    "DevOps",
    "software engineer portfolio",
    "React developer",
    "Node.js developer",
    "Go developer",
    "YOLOv8 traffic prediction",
    "competitive programming platform",
    "end-to-end encrypted chat",
    "HCLTech intern",
    "SRM University-AP",
  ],
  locale: "en_IN",
  themeColor: "#0a0509",
  sameAs: [PROFILE_LINKS.githubUrl, ...(PROFILE_LINKS.linkedinUrl ? [PROFILE_LINKS.linkedinUrl] : [])],
} as const;
