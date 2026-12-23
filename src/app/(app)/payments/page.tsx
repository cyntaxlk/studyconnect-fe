import type { Metadata } from "next"
import { Suspense } from "react"

import { MyPayments } from "@/components/payments/my-payments"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Payments" }

export default function PaymentsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyPayments />
    </Suspense>
  )
}
