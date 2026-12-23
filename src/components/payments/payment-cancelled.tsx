"use client"

import { CircleSlashIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { PaymentMessage } from "@/components/payments/payment-message"
import { Button } from "@/components/ui/button"

/** Where PayHere sends the requester when they leave its checkout. Reads the URL, so it sits inside <Suspense>. */
export function PaymentCancelled() {
  const contractId = useSearchParams().get("contractId")
  return (
    <PaymentMessage
      icon={CircleSlashIcon}
      title="Nothing was paid"
      body="You left PayHere's checkout before paying. The contract is still waiting for your payment, and you can try again from it."
      action={
        <Button asChild>
          <Link href={contractId ? `/contracts/${contractId}` : "/contracts"}>
            {contractId ? "Back to the contract" : "Your contracts"}
          </Link>
        </Button>
      }
    />
  )
}
