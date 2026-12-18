import type { Metadata } from "next"
import { Suspense } from "react"

import { Dashboard } from "@/components/dashboard/dashboard"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Dashboard" }

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  )
}
