import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton"
import { Unsubscribe } from "@/components/auth/unsubscribe"

// A one-off page reached from an emailed link or a form: keep it out of search results.
export const metadata: Metadata = { title: "Notification emails", robots: { index: false } }

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Unsubscribe />
    </Suspense>
  )
}
