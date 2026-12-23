import { CalendarClockIcon } from "lucide-react"
import Link from "next/link"

import { ContractStatusBadge } from "@/components/contracts/contract-status-badge"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import type { ContractListItem } from "@/lib/api/types"
import { formatDue, formatMoney, fullName, isOverdue } from "@/lib/format"
import { contractPaymentLabel, contractPaymentTone } from "@/lib/labels"
import { cn } from "@/lib/utils"

/** A contract in a list, from the viewer's side: who the other party is and what the viewer is on it. */
export function ContractCard({ contract, userId }: { contract: ContractListItem; userId: string | undefined }) {
  const asWorker = contract.worker.id === userId
  const other = asWorker ? contract.requester : contract.worker
  const open = contract.status === "Active" || contract.status === "Delivered"
  return (
    <Link
      href={`/contracts/${contract.id}`}
      className="group flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="min-w-0 space-y-1.5">
        <p className="font-medium text-pretty group-hover:underline group-hover:underline-offset-4">
          {contract.task.title}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <UserAvatar user={other} className="size-4" />
            {asWorker ? "For" : "With"} {fullName(other)}
          </span>
          <span>{asWorker ? "You're the worker" : "You're the requester"}</span>
          {open && !contract.awaitingPayment && (
            <span className={cn("inline-flex items-center gap-1", isOverdue(contract.dueAt) && "text-destructive")}>
              <CalendarClockIcon className="size-3" /> {formatDue(contract.dueAt)}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:shrink-0">
        <span className="font-semibold tabular-nums">{formatMoney(contract.price, contract.currency)}</span>
        {contract.awaitingPayment ? (
          <StatusBadge tone={contractPaymentTone.awaiting}>{contractPaymentLabel.awaiting}</StatusBadge>
        ) : (
          <ContractStatusBadge status={contract.status} />
        )}
      </div>
    </Link>
  )
}
