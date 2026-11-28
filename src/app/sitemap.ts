import type { MetadataRoute } from "next";
import { WORK_PROJECTS } from "@/data/profile";
import { SITE } from "@/lib/site";

/** Fixed date of the last content update (a request-time `new Date()` would make this dynamic). */
const LAST_UPDATED = "2026-11-28";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE.url}/`,
      lastModified: LAST_UPDATED,
      changeFrequency: "monthly",
      priority: 1,
      // Image sitemap: the portrait and every project screenshot
      images: [
        `${SITE.url}/avatar.png`,
        ...WORK_PROJECTS.flatMap((p) => (p.image ? [`${SITE.url}${p.image.src}`] : [])),
      ],
    },
    { url: `${SITE.url}/Bhaavya_Sura_Resume.pdf`, lastModified: LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE.url}/blog`, lastModified: LAST_UPDATED, changeFrequency: "weekly", priority: 0.6 },
  ];
}
