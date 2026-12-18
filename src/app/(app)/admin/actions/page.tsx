import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminLogPage } from "@/components/admin/admin-log-page"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Admin log" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminLogPage />
    </Suspense>
  )
}
