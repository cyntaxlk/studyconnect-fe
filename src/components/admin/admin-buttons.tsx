"use client"

import { BanIcon, EyeOffIcon, RotateCcwIcon, ShieldOffIcon, XCircleIcon } from "lucide-react"

import { useAdminActions } from "@/components/admin/use-admin-actions"
import { TextDialog } from "@/components/shared/text-dialog"
import { Button } from "@/components/ui/button"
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

/** Cancel a running contract to settle a dispute. */
export function AdminCancelContractButton({ contractId, size }: { contractId: string; size?: Size }) {
  const { cancelContract } = useAdminActions()
  return (
    <ReasonButton
      icon={<XCircleIcon />}
      label="Cancel as admin"
      title="Cancel this contract?"
      description="The task goes back on the marketplace. Both sides are told and see your reason."
      submitLabel="Cancel contract"
      destructive
      size={size}
      onSubmit={(reason) => cancelContract.mutateAsync({ contractId, reason })}
    />
  )
}
