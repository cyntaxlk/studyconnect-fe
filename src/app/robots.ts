import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site"

/** Crawlers may read the public pages; the API routes and the signed-in app are no use to them. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/dashboard",
        "/my-tasks",
        "/proposals",
        "/contracts",
        "/messages",
        "/notifications",
        "/settings",
        "/reports",
        "/payments",
        "/admin",
      ],
    },
    sitemap: new URL("/sitemap.xml", SITE_URL).toString(),
  }
}
