import type { Metadata } from "next"
import { Suspense, use } from "react"

import { AdminReportDetail } from "@/components/admin/admin-report-detail"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Report" }

function ReportRoute({ params }: { params: PageProps<"/admin/reports/[reportId]">["params"] }) {
  const { reportId } = use(params)
  return <AdminReportDetail reportId={reportId} />
}

export default function Page({ params }: PageProps<"/admin/reports/[reportId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ReportRoute params={params} />
    </Suspense>
  )
}
