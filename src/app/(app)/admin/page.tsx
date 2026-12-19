import type { Metadata } from "next"
import { Suspense } from "react"

import { ReportQueue } from "@/components/admin/report-queue"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Reports" }

export default function AdminReportsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReportQueue />
    </Suspense>
  )
}
