"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { CircleCheckIcon, CircleSlashIcon, ClockIcon, FileSignatureIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { PaymentMessage } from "@/components/payments/payment-message"
import { ErrorState } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { contractsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"

const POLL_MS = 3_000
/** After this, stop promising and say it is still being confirmed. */
const PATIENCE_MS = 60_000

/**
 * Where PayHere sends the requester after a checkout. PayHere does not say how it went, and its confirmation reaches the
 * API separately, so this never shows success on its own: it reads the contract until `paidAt` is set, then goes to the
 * contract. Reads the URL, so it sits inside <Suspense>.
 */
export function PaymentReturn() {
  const contractId = useSearchParams().get("contractId")
  const router = useRouter()
  const queryClient = useQueryClient()
  const [slow, setSlow] = useState(false)
  const done = useRef(false)

  const {
    data: contract,
    error,
    refetch,
  } = useQuery({
    queryKey: queryKeys.contracts.detail(contractId ?? ""),
    queryFn: () => contractsApi.get(contractId!),
    enabled: !!contractId,
    // Always ask the API: a cached contract from before the checkout says nothing about it.
    refetchOnMount: "always",
    refetchInterval: (query) =>
      query.state.data?.paidAt || (query.state.data && !query.state.data.awaitingPayment) ? false : POLL_MS,
  })

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), PATIENCE_MS)
    return () => clearTimeout(timer)
  }, [contractId])

  const paid = !!contract?.paidAt
  useEffect(() => {
    if (!paid || done.current || !contractId) return
    done.current = true
    queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all, refetchType: "inactive" })
    queryClient.invalidateQueries({ queryKey: queryKeys.payments.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    toast.success("Payment confirmed. The worker can start.")
    router.replace(`/contracts/${contractId}`)
  }, [paid, contractId, queryClient, router])

  if (!contractId) return <NoContract />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const contractLink = (
    <Button asChild variant={slow ? "default" : "outline"}>
      <Link href={`/contracts/${contractId}`}>Go to the contract</Link>
    </Button>
  )

  if (paid) {
    return <PaymentMessage icon={CircleCheckIcon} title="Payment confirmed" body="Taking you to the contract…" busy />
  }
  if (contract && !contract.awaitingPayment) {
    // Cancelled meanwhile, or a contract that never needed paying.
    return (
      <PaymentMessage
        icon={CircleSlashIcon}
        title="This contract is not waiting for a payment"
        body="It may have been cancelled. If you were charged, the payment will be refunded."
        action={contractLink}
      />
    )
  }
  if (slow) {
    return (
      <PaymentMessage
        icon={ClockIcon}
        title="Your payment is still being confirmed"
        body="PayHere has not confirmed it yet. This can take a few minutes: the contract shows it once it arrives, and the worker is told then. Don't pay again in the meantime."
        action={contractLink}
      />
    )
  }
  return (
    <PaymentMessage
      icon={ClockIcon}
      title="Confirming your payment"
      body="Waiting for PayHere to confirm it. This usually takes a few seconds."
      busy
    />
  )
}

function NoContract() {
  return (
    <PaymentMessage
      icon={FileSignatureIcon}
      title="Which contract was this for?"
      body="This link is missing its contract. Find it among your contracts: it shows whether the payment went through."
      action={
        <Button asChild variant="outline">
          <Link href="/contracts">Your contracts</Link>
        </Button>
      }
    />
  )
}
