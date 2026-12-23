import { StatusBadge } from "@/components/shared/status-badge"
import type { PaymentStatus } from "@/lib/api/types"
import { paymentStatusLabel, paymentStatusTone } from "@/lib/labels"

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <StatusBadge tone={paymentStatusTone[status]}>{paymentStatusLabel[status]}</StatusBadge>
}
