"use client"

import { CheckIcon, MessageSquareIcon, PencilIcon, Undo2Icon, XIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { ProposalForm } from "@/components/proposals/proposal-form"
import { ProposalStatusBadge } from "@/components/proposals/proposal-status-badge"
import { useProposalActions } from "@/components/proposals/use-proposal-actions"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { UserLink } from "@/components/shared/user-link"
import { Button } from "@/components/ui/button"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import type { Proposal } from "@/lib/api/types"
import { formatMoney, formatRelative } from "@/lib/format"

/**
 * One proposal. `viewer` decides the actions: the worker revises or withdraws a pending one; the requester accepts or
 * declines it while the task is open.
 */
export function ProposalCard({
  proposal,
  viewer,
  showTask,
  currency,
  extraActions,
}: {
  proposal: Proposal
  viewer: "worker" | "requester"
  showTask?: boolean
  currency?: string
  extraActions?: React.ReactNode
}) {
  const [editing, setEditing] = useState(false)
  const actions = useProposalActions()
  useResetOnHide(() => setEditing(false))
  const pending = proposal.status === "Pending"
  const money = currency ?? proposal.currency

  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {showTask ? (
            <Link href={`/tasks/${proposal.task.id}`} className="font-medium hover:underline hover:underline-offset-4">
              {proposal.task.title}
            </Link>
          ) : (
            <UserLink user={proposal.worker} />
          )}
          <p className="text-xs text-muted-foreground">
            Sent {formatRelative(proposal.createdAt)}
            {proposal.modifiedAt && " · edited"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-semibold tabular-nums">{formatMoney(proposal.price, money)}</span>
          <ProposalStatusBadge status={proposal.status} />
        </div>
      </div>

      {editing ? (
        <div className="mt-4 border-t pt-4">
          <ProposalForm
            currency={money}
            budget={proposal.task.budget}
            initial={{ price: proposal.price, message: proposal.message }}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSubmit={async (fields) => {
              await actions.update.mutateAsync({ proposalId: proposal.id, fields })
              setEditing(false)
            }}
          />
        </div>
      ) : (
        <p className="mt-3 text-sm break-words whitespace-pre-wrap text-muted-foreground">{proposal.message}</p>
      )}

      {!editing && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {viewer === "worker" && pending && (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                <PencilIcon /> Edit
              </Button>
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm">
                    <Undo2Icon /> Withdraw
                  </Button>
                }
                title="Withdraw this proposal?"
                description="The requester can no longer accept it, and its conversation becomes read-only."
                confirmLabel="Withdraw"
                destructive
                onConfirm={() => actions.withdraw.mutateAsync(proposal.id)}
              />
            </>
          )}
          {viewer === "requester" && pending && proposal.task.status === "Open" && (
            <>
              <ConfirmDialog
                trigger={
                  <Button size="sm">
                    <CheckIcon /> Accept
                  </Button>
                }
                title={`Accept for ${formatMoney(proposal.price, money)}?`}
                description="A contract starts at this price and the task goes in progress. You may be asked to pay first: the worker then starts once your payment is confirmed. Other pending proposals stay on hold and come back if the contract is cancelled."
                confirmLabel="Accept proposal"
                onConfirm={() => actions.accept.mutateAsync(proposal.id)}
              />
              <ConfirmDialog
                trigger={
                  <Button variant="ghost" size="sm">
                    <XIcon /> Decline
                  </Button>
                }
                title="Decline this proposal?"
                description="The worker is told it was declined. This cannot be undone."
                confirmLabel="Decline"
                destructive
                onConfirm={() => actions.decline.mutateAsync(proposal.id)}
              />
            </>
          )}
          {proposal.conversationId && (
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/messages/${proposal.conversationId}`}>
                <MessageSquareIcon /> Message
              </Link>
            </Button>
          )}
          {extraActions}
        </div>
      )}
    </div>
  )
}
