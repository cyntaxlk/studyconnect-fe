import type { Metadata } from "next"
import { Suspense } from "react"

import { MyReports } from "@/components/reports/my-reports"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "My reports" }

export default function ReportsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyReports />
    </Suspense>
  )
}
