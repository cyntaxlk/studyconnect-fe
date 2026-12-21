import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton"
import { VerifyEmail } from "@/components/auth/verify-email"

// A one-off page reached from an emailed link or a form: keep it out of search results.
export const metadata: Metadata = { title: "Verify your email", robots: { index: false } }

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <VerifyEmail />
    </Suspense>
  )
}
