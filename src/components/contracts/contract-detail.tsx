"use client"

import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeftIcon,
  CalendarCheckIcon,
  CalendarClockIcon,
  CheckIcon,
  CircleSlashIcon,
  CreditCardIcon,
  HourglassIcon,
  MessageSquareWarningIcon,
  PlayIcon,
  WalletIcon,
  XCircleIcon,
} from "lucide-react"
import Link from "next/link"

import { ContractStatusBadge } from "@/components/contracts/contract-status-badge"
import { DeliveryComposer } from "@/components/contracts/delivery-composer"
import { DeliveryTimeline } from "@/components/contracts/delivery-timeline"
import { useContractActions } from "@/components/contracts/use-contract-actions"
import { CheckoutDialog } from "@/components/payments/checkout-dialog"
import { ContractPayments } from "@/components/payments/contract-payments"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { TextDialog } from "@/components/shared/text-dialog"
import { UserLink } from "@/components/shared/user-link"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useCurrentUser } from "@/hooks/use-current-user"
import { contractsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import type { Contract } from "@/lib/api/types"
import { formatDate, formatDateTime, formatDue, formatMoney, fullName, isOverdue } from "@/lib/format"
import { contractPaymentLabel, contractPaymentTone } from "@/lib/labels"
import { LIMITS } from "@/lib/validation"
import { cn } from "@/lib/utils"

export type ContractViewer = "worker" | "requester" | "other"

export function ContractDetail({
  contractId,
  actions,
  extras,
}: {
  contractId: string
  /** Buttons other areas add to the header (disputes). */
  actions?: (contract: Contract, viewer: ContractViewer) => React.ReactNode
  /** Sections other areas add under the deliveries (reviews, chat, reports). */
  extras?: (contract: Contract, viewer: ContractViewer) => React.ReactNode
}) {
  const {
    data: contract,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.contracts.detail(contractId),
    queryFn: () => contractsApi.get(contractId),
  })
  const { data: user } = useCurrentUser()

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const viewer: ContractViewer =
    user?.id === contract.worker.id ? "worker" : user?.id === contract.requester.id ? "requester" : "other"
  const open = contract.status === "Active" || contract.status === "Delivered"
  const lastDelivery = contract.deliveries.at(-1)
  const revision = lastDelivery?.response === "ChangesRequested"
  const paidAndOpen = open && !!contract.paidAt
  // Once paid, the requester disputes instead of cancelling: only the worker or an admin can cancel (and so refund).
  const canCancel = open && viewer !== "other" && !(viewer === "requester" && paidAndOpen)

  return (
    <div className="space-y-6">
      <Link
        href="/contracts"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Contracts
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <ContractStatusBadge status={contract.status} />
            {contract.awaitingPayment && (
              <StatusBadge tone={contractPaymentTone.awaiting}>{contractPaymentLabel.awaiting}</StatusBadge>
            )}
            {paidAndOpen && <StatusBadge tone={contractPaymentTone.paid}>{contractPaymentLabel.paid}</StatusBadge>}
            {viewer !== "other" && (
              <span className="text-xs text-muted-foreground">
                {viewer === "worker" ? "You're the worker" : "You're the requester"}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-semibold text-pretty">
            <Link href={`/tasks/${contract.task.id}`} className="hover:underline hover:underline-offset-4">
              {contract.task.title}
            </Link>
          </h1>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {actions?.(contract, viewer)}
          {canCancel && <CancelContractButton contract={contract} />}
        </div>
      </div>

      <NextStep contract={contract} viewer={viewer} />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          {viewer === "requester" && contract.status === "Delivered" && <RespondToDelivery contract={contract} />}
          {viewer === "worker" && contract.status === "Active" && !contract.awaitingPayment && (
            <DeliveryComposer contractId={contract.id} revision={revision} />
          )}
          <DeliveryTimeline contract={contract} />
          {extras?.(contract, viewer)}
        </div>
        <div className="space-y-6">
          <ContractSummary contract={contract} />
          <ContractPayments contract={contract} viewer={viewer} />
        </div>
      </div>
    </div>
  )
}

function NextStep({ contract, viewer }: { contract: Contract; viewer: ContractViewer }) {
  const last = contract.deliveries.at(-1)
  if (contract.status === "Cancelled") {
    const by = contract.cancelledByAdmin
      ? "a moderator"
      : contract.cancelledById === contract.worker.id
        ? fullName(contract.worker)
        : fullName(contract.requester)
    return (
      <Alert>
        <CircleSlashIcon />
        <AlertTitle>
          Cancelled by {by}
          {contract.cancelledAt && ` on ${formatDate(contract.cancelledAt)}`}
        </AlertTitle>
        {contract.cancellationReason && <AlertDescription>{contract.cancellationReason}</AlertDescription>}
      </Alert>
    )
  }
  if (contract.status === "Completed") {
    return (
      <Alert>
        <CheckIcon />
        <AlertTitle>Completed{contract.completedAt && ` on ${formatDate(contract.completedAt)}`}</AlertTitle>
        <AlertDescription>The work was approved. Each side can now review the other.</AlertDescription>
      </Alert>
    )
  }
  if (contract.status === "Delivered") {
    return (
      <Alert>
        <HourglassIcon />
        <AlertTitle>{viewer === "requester" ? "Your review is needed" : "Waiting for the requester"}</AlertTitle>
        <AlertDescription>
          {viewer === "requester"
            ? "Check the delivery below, then approve it or ask for changes."
            : "The work was delivered. The requester will approve it or ask for changes."}
        </AlertDescription>
      </Alert>
    )
  }
  if (contract.awaitingPayment) {
    return viewer === "requester" ? (
      <Alert>
        <CreditCardIcon />
        <AlertTitle>Pay to start the work</AlertTitle>
        <AlertDescription>
          <p>
            You pay through PayHere. StudyConnect holds the money until you approve the work, and refunds you if the
            contract is cancelled. The worker starts once your payment is confirmed.
          </p>
          <CheckoutDialog contract={contract} />
        </AlertDescription>
      </Alert>
    ) : (
      <Alert>
        <HourglassIcon />
        <AlertTitle>Waiting for the requester to pay</AlertTitle>
        <AlertDescription>
          {viewer === "worker"
            ? "You can start once their payment is confirmed. You'll be notified."
            : "The work starts once the requester's payment is confirmed."}
        </AlertDescription>
      </Alert>
    )
  }
  const changes = last?.response === "ChangesRequested"
  return (
    <Alert>
      {changes ? <MessageSquareWarningIcon /> : <PlayIcon />}
      <AlertTitle>{changes ? "Changes were requested" : "In progress"}</AlertTitle>
      <AlertDescription>
        {viewer === "worker"
          ? changes
            ? "Read the feedback on the last delivery and deliver again."
            : "Deliver the work below when it's ready."
          : changes
            ? "The worker is making the changes you asked for."
            : "The worker is on it. You'll be notified when they deliver."}
      </AlertDescription>
    </Alert>
  )
}

function RespondToDelivery({ contract }: { contract: Contract }) {
  const { approve, requestChanges } = useContractActions(contract.id)
  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium">Is the work done?</p>
          <p className="text-sm text-muted-foreground">Approving completes the contract and the task.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <TextDialog
            trigger={<Button variant="outline">Request changes</Button>}
            title="Request changes"
            description="The contract goes back to the worker with your feedback."
            label="What should change?"
            maxLength={LIMITS.longTextMax}
            submitLabel="Send feedback"
            onSubmit={(feedback) => requestChanges.mutateAsync(feedback)}
          />
          <ConfirmDialog
            trigger={
              <Button>
                <CheckIcon /> Approve
              </Button>
            }
            title="Approve the work?"
            description={`This completes the contract at ${formatMoney(contract.price, contract.currency)}. It cannot be undone.`}
            confirmLabel="Approve and complete"
            onConfirm={() => approve.mutateAsync()}
          />
        </div>
      </CardContent>
    </Card>
  )
}

function CancelContractButton({ contract }: { contract: Contract }) {
  const { cancel } = useContractActions(contract.id)
  return (
    <TextDialog
      trigger={
        <Button variant="ghost" size="sm" className="text-destructive">
          <XCircleIcon /> Cancel contract
        </Button>
      }
      title="Cancel this contract?"
      description={
        contract.paidAt
          ? "The task goes back on the marketplace, the requester is refunded what they paid, and they are told why. This cannot be undone."
          : "The task goes back on the marketplace and the other side is told why. This cannot be undone."
      }
      label="Reason"
      hint="The other side will see this."
      maxLength={LIMITS.reasonMax}
      submitLabel="Cancel contract"
      destructive
      onSubmit={(reason) => cancel.mutateAsync(reason)}
    />
  )
}

function ContractSummary({ contract }: { contract: Contract }) {
  const open = contract.status === "Active" || contract.status === "Delivered"
  return (
    <Card className="h-fit">
      <CardContent className="space-y-4 text-sm">
        <Row icon={WalletIcon} label="Price">
          <span className="text-base font-semibold tabular-nums">{formatMoney(contract.price, contract.currency)}</span>
        </Row>
        <Row icon={CalendarClockIcon} label="Due">
          <span>{formatDateTime(contract.dueAt)}</span>
          {open && (
            <span
              className={cn("block text-xs text-muted-foreground", isOverdue(contract.dueAt) && "text-destructive")}
            >
              {formatDue(contract.dueAt)}
            </span>
          )}
        </Row>
        <Row icon={PlayIcon} label="Started">
          {formatDate(contract.startedAt)}
        </Row>
        {contract.completedAt && (
          <Row icon={CalendarCheckIcon} label="Completed">
            {formatDate(contract.completedAt)}
          </Row>
        )}
        <div className="space-y-3 border-t pt-4">
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">Requester</p>
            <UserLink user={contract.requester} />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground">Worker</p>
            <UserLink user={contract.worker} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div>{children}</div>
      </div>
    </div>
  )
}
