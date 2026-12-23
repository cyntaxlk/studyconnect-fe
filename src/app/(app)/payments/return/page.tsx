import type { Metadata } from "next"
import { Suspense } from "react"

import { PaymentReturn } from "@/components/payments/payment-return"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Confirming your payment" }

/** PayHere sends the requester here after a checkout, with `?contractId=`. */
export default function PaymentReturnPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PaymentReturn />
    </Suspense>
  )
}
