import type { Metadata } from "next"
import { Suspense } from "react"

import { PaymentCancelled } from "@/components/payments/payment-cancelled"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Payment cancelled" }

/** PayHere sends the requester here when they leave its checkout, with `?contractId=`. */
export default function PaymentCancelledPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PaymentCancelled />
    </Suspense>
  )
}
