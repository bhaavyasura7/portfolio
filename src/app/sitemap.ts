import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Fixed date of the last content update (a request-time `new Date()` would make this dynamic). */
const LAST_UPDATED = "2026-11-27";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, lastModified: LAST_UPDATED, changeFrequency: "monthly", priority: 1 },
  ];
}
