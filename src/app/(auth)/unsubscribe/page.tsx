import type { Metadata } from "next"
import { Suspense } from "react"

import { AuthCardSkeleton } from "@/components/auth/auth-card-skeleton"
import { Unsubscribe } from "@/components/auth/unsubscribe"

export const metadata: Metadata = { title: "Notification emails" }

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <Unsubscribe />
    </Suspense>
  )
}
