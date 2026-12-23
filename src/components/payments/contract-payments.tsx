import { CreditCardIcon } from "lucide-react"

import type { ContractViewer } from "@/components/contracts/contract-detail"
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Contract, Payment } from "@/lib/api/types"
import { formatDate, formatMoney } from "@/lib/format"

/**
 * What became of a paid contract's money, from the viewer's side: the requester sees what they paid and any refund, the
 * worker what they earn and the payout; anyone else (an admin) sees both. Shown only on contracts paid through PayHere.
 */
export function ContractPayments({ contract, viewer }: { contract: Contract; viewer: ContractViewer }) {
  if (!contract.requiresPayment) return null
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <CreditCardIcon className="size-4 text-muted-foreground" /> Payment
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {contract.payments.length === 0 ? (
          <p className="text-muted-foreground">
            {contract.awaitingPayment
              ? viewer === "requester"
                ? "Not paid yet. The worker starts once you pay."
                : "Not paid yet."
              : "Nothing was paid."}
          </p>
        ) : (
          // Usually one; more when the requester paid twice and the extra one is due back.
          contract.payments.map((payment) => <PaymentLine key={payment.id} payment={payment} viewer={viewer} />)
        )}
      </CardContent>
    </Card>
  )
}

function PaymentLine({ payment, viewer }: { payment: Payment; viewer: ContractViewer }) {
  const money = (amount: number) => formatMoney(amount, payment.currency)
  return (
    <div className="space-y-2 not-first:border-t not-first:pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PaymentStatusBadge status={payment.status} />
        {payment.paidAt && <span className="text-xs text-muted-foreground">{formatDate(payment.paidAt)}</span>}
      </div>
      <dl className="space-y-1">
        {viewer !== "worker" && (
          <Amount label={viewer === "requester" ? "You paid" : "Requester paid"}>
            {money(payment.amount)}
            {payment.serviceFee > 0 && (
              <span className="block text-xs text-muted-foreground">
                Includes a {payment.serviceFeePercent}% service fee of {money(payment.serviceFee)}
              </span>
            )}
          </Amount>
        )}
        {viewer !== "requester" && (
          <Amount label={viewer === "worker" ? "You get" : "Worker gets"}>
            {money(payment.payout)}
            {payment.commission > 0 && (
              <span className="block text-xs text-muted-foreground">
                After a {payment.commissionPercent}% commission of {money(payment.commission)}
              </span>
            )}
          </Amount>
        )}
      </dl>
      <Outcome payment={payment} viewer={viewer} />
    </div>
  )
}

function Amount({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{children}</dd>
    </div>
  )
}

/** The line that says where the money is now, for the side it concerns. */
function Outcome({ payment, viewer }: { payment: Payment; viewer: ContractViewer }) {
  const requester = viewer !== "worker"
  const worker = viewer !== "requester"
  const own = viewer !== "other"
  const reference = (ref: string | null) => ref && <span className="block text-xs">Reference: {ref}</span>

  switch (payment.status) {
    case "PayoutDue":
      return worker ? (
        <p className="text-muted-foreground">{own ? "Your payout is on its way." : "The worker's payout is due."}</p>
      ) : null
    case "PaidOut":
      return worker ? (
        <p className="text-muted-foreground">
          Paid out{payment.paidOutAt && ` on ${formatDate(payment.paidOutAt)}`}.{reference(payment.payoutReference)}
        </p>
      ) : null
    case "RefundDue":
    case "Refunding":
      return requester ? (
        <p className="text-muted-foreground">
          {own ? "Your refund is on its way." : "A refund to the requester is due."}
        </p>
      ) : null
    case "Refunded":
      return requester ? (
        <p className="text-muted-foreground">
          Refunded{payment.refundedAt && ` on ${formatDate(payment.refundedAt)}`}.{reference(payment.refundReference)}
        </p>
      ) : null
    case "ChargedBack":
      return (
        <p className="text-muted-foreground">
          The card&apos;s bank took this payment back
          {payment.chargedBackAt && ` on ${formatDate(payment.chargedBackAt)}`}.
        </p>
      )
    default:
      return null
  }
}
