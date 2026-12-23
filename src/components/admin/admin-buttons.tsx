"use client"

import {
  BanknoteIcon,
  BanIcon,
  ClipboardCheckIcon,
  EyeOffIcon,
  RotateCcwIcon,
  ShieldOffIcon,
  XCircleIcon,
} from "lucide-react"

import { ReferenceDialog } from "@/components/admin/reference-dialog"
import { useAdminActions } from "@/components/admin/use-admin-actions"
import { TextDialog } from "@/components/shared/text-dialog"
import { Button } from "@/components/ui/button"
import type { Payment, UserSummary } from "@/lib/api/types"
import { formatMoney, fullName } from "@/lib/format"
import { LIMITS } from "@/lib/validation"

type Size = "sm" | "default"

function ReasonButton({
  icon,
  label,
  title,
  description,
  submitLabel,
  destructive,
  size = "sm",
  onSubmit,
}: {
  icon: React.ReactNode
  label: string
  title: string
  description: React.ReactNode
  submitLabel: string
  destructive?: boolean
  size?: Size
  onSubmit: (reason: string) => Promise<unknown>
}) {
  return (
    <TextDialog
      trigger={
        <Button variant={destructive ? "destructive" : "outline"} size={size}>
          {icon} {label}
        </Button>
      }
      title={title}
      description={description}
      label="Reason"
      hint="Goes in the admin log."
      maxLength={LIMITS.reasonMax}
      submitLabel={submitLabel}
      destructive={destructive}
      onSubmit={onSubmit}
    />
  )
}

/** Take a task down, or put back one taken down by mistake. */
export function TaskModerationButton({ taskId, takenDown, size }: { taskId: string; takenDown: boolean; size?: Size }) {
  const { takeDownTask, restoreTask } = useAdminActions()
  return takenDown ? (
    <ReasonButton
      icon={<RotateCcwIcon />}
      label="Restore task"
      title="Restore this task?"
      description="It becomes visible again but stays closed. Proposals and contracts it closed are not reopened."
      submitLabel="Restore"
      size={size}
      onSubmit={(reason) => restoreTask.mutateAsync({ taskId, reason })}
    />
  ) : (
    <ReasonButton
      icon={<EyeOffIcon />}
      label="Take down"
      title="Take this task down?"
      description="Only its requester, the workers who proposed and admins will see it. It closes: pending proposals close and a running contract is cancelled. The requester sees the reason."
      submitLabel="Take down"
      destructive
      size={size}
      onSubmit={(reason) => takeDownTask.mutateAsync({ taskId, reason })}
    />
  )
}

/** Take a review down, or put it back. */
export function ReviewModerationButton({
  reviewId,
  takenDown,
  size,
}: {
  reviewId: string
  takenDown: boolean
  size?: Size
}) {
  const { takeDownReview, restoreReview } = useAdminActions()
  return takenDown ? (
    <ReasonButton
      icon={<RotateCcwIcon />}
      label="Restore review"
      title="Restore this review?"
      description="It goes back on the profile and counts towards the rating again."
      submitLabel="Restore"
      size={size}
      onSubmit={(reason) => restoreReview.mutateAsync({ reviewId, reason })}
    />
  ) : (
    <ReasonButton
      icon={<EyeOffIcon />}
      label="Take down review"
      title="Take this review down?"
      description="It leaves the profile and the ratings, and can no longer be edited. Its writer is told and sees the reason."
      submitLabel="Take down"
      destructive
      size={size}
      onSubmit={(reason) => takeDownReview.mutateAsync({ reviewId, reason })}
    />
  )
}

/** Suspend an account, or lift the suspension. */
export function UserModerationButton({ userId, suspended, size }: { userId: string; suspended: boolean; size?: Size }) {
  const { suspendUser, restoreUser } = useAdminActions()
  return suspended ? (
    <ReasonButton
      icon={<ShieldOffIcon />}
      label="Lift suspension"
      title="Lift this suspension?"
      description="They can sign in again. Tasks that left the marketplace do not come back on their own."
      submitLabel="Lift suspension"
      size={size}
      onSubmit={(reason) => restoreUser.mutateAsync({ userId, reason })}
    />
  ) : (
    <ReasonButton
      icon={<BanIcon />}
      label="Suspend"
      title="Suspend this account?"
      description="They are signed out at once and every request is refused with your reason. Their open tasks leave the marketplace; nothing is cancelled."
      submitLabel="Suspend"
      destructive
      size={size}
      onSubmit={(reason) => suspendUser.mutateAsync({ userId, reason })}
    />
  )
}

/** Cancel a running contract to settle a dispute. A paid one then owes the requester a refund. */
export function AdminCancelContractButton({
  contractId,
  paid,
  size,
}: {
  contractId: string
  paid?: boolean
  size?: Size
}) {
  const { cancelContract } = useAdminActions()
  return (
    <ReasonButton
      icon={<XCircleIcon />}
      label="Cancel as admin"
      title="Cancel this contract?"
      description={
        paid
          ? "The task goes back on the marketplace and the payment becomes due back to the requester. Both sides are told and see your reason."
          : "The task goes back on the marketplace. Both sides are told and see your reason."
      }
      submitLabel="Cancel contract"
      destructive
      size={size}
      onSubmit={(reason) => cancelContract.mutateAsync({ contractId, reason })}
    />
  )
}

/**
 * What an admin can do with a payment that waits on them. PayHere cannot pay workers, so a payout is a bank transfer
 * recorded here. A refund goes through PayHere from here, or is made in PayHere's portal and recorded.
 */
export function PaymentButtons({
  payment,
  requester,
  worker,
  size = "sm",
}: {
  payment: Payment
  requester: UserSummary
  worker: UserSummary
  size?: Size
}) {
  const { refundPayment, recordRefund, recordPayout } = useAdminActions()
  const money = (amount: number) => formatMoney(amount, payment.currency)

  const recordRefundButton = (
    <ReferenceDialog
      trigger={
        <Button variant="outline" size={size}>
          <ClipboardCheckIcon /> Record refund
        </Button>
      }
      title="Record a refund"
      description={`For a refund of ${money(payment.amount)} to ${fullName(requester)} made in PayHere's portal.`}
      referenceLabel="Refund reference"
      referenceHint="PayHere's reference for the refund. The requester sees it."
      submitLabel="Record refund"
      onSubmit={(values) => recordRefund.mutateAsync({ paymentId: payment.id, ...values })}
    />
  )

  switch (payment.status) {
    case "PayoutDue":
      return (
        <ReferenceDialog
          trigger={
            <Button size={size}>
              <BanknoteIcon /> Record payout
            </Button>
          }
          title="Record a payout"
          description={`Transfer ${money(payment.payout)} to ${fullName(worker)} first, then record the transfer here.`}
          referenceLabel="Transfer reference"
          referenceHint="The bank's reference for the transfer. The worker sees it."
          submitLabel="Record payout"
          onSubmit={(values) => recordPayout.mutateAsync({ paymentId: payment.id, ...values })}
        />
      )
    case "RefundDue":
      return (
        <>
          <TextDialog
            trigger={
              <Button size={size}>
                <RotateCcwIcon /> Refund
              </Button>
            }
            title={`Refund ${money(payment.amount)}?`}
            description={`PayHere returns it to ${fullName(requester)}'s card. This cannot be undone.`}
            label="Reason"
            hint="Goes in the admin log and to PayHere."
            maxLength={LIMITS.reasonMax}
            submitLabel="Refund through PayHere"
            onSubmit={(reason) => refundPayment.mutateAsync({ paymentId: payment.id, reason })}
          />
          {recordRefundButton}
        </>
      )
    case "Refunding":
      return recordRefundButton
    default:
      return null
  }
}
