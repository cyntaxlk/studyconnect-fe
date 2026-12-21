import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton"
import { ResetPasswordForm } from "@/components/auth/reset-password-form"

// A one-off page reached from an emailed link or a form: keep it out of search results.
export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } }

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  )
}
