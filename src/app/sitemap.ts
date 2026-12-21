import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site"

/** The public pages. Everything else needs an account. */
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: new URL(path, SITE_URL).toString(),
    changeFrequency: "monthly",
    priority,
  })
  return [page("/", 1), page("/register", 0.6), page("/login", 0.5)]
}
