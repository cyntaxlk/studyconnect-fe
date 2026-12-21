import type { Metadata } from "next"

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

// A one-off page reached from an emailed link or a form: keep it out of search results.
export const metadata: Metadata = { title: "Reset your password", robots: { index: false } }

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
