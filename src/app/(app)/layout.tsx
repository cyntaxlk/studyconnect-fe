import type { Metadata } from "next"

import { AppHeader } from "@/components/layout/app-header"
import { VerifyEmailBanner } from "@/components/layout/verify-email-banner"

// Signed-in pages are private: search engines only ever see the sign-in redirect.
export const metadata: Metadata = { robots: { index: false, follow: false } }

/** Every signed-in page: the header, the verification reminder, and a centred column over a soft brand wash. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(60rem_20rem_at_15%_-10%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent),radial-gradient(50rem_18rem_at_90%_-5%,color-mix(in_oklch,var(--brand-pink)_10%,transparent),transparent)]"
      />
      <AppHeader />
      <VerifyEmailBanner />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </>
  )
}
