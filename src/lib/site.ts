/**
 * The app's public address, for the absolute URLs link previews need (og:image, og:url, the sitemap). Set
 * NEXT_PUBLIC_SITE_URL to the production address; on Netlify, the build's own URL variable is the fallback.
 */
export const SITE_URL = new URL(process.env.NEXT_PUBLIC_SITE_URL || process.env.URL || "http://localhost:3000")

export const SITE_NAME = "StudyConnect"

export const SITE_TAGLINE = "Get help with your work, or get paid to help others"

export const SITE_DESCRIPTION =
  "Post a study task and choose from offers, or find tasks you can do and get paid. One account does both: chat on every proposal, approve the work, review each other."
