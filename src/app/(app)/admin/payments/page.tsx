import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminPayments } from "@/components/admin/admin-payments"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Payments" }

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminPayments />
    </Suspense>
  )
}
