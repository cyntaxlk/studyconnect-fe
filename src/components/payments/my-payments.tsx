"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { WalletIcon } from "lucide-react"
import Link from "next/link"

import { PaymentStatusBadge } from "@/components/payments/payment-status-badge"
import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useUrlState } from "@/hooks/use-url-state"
import { paymentsApi } from "@/lib/api/payments"
import { queryKeys } from "@/lib/api/query-keys"
import { CONTRACT_ROLES, type ContractRole, type PaymentListItem } from "@/lib/api/types"
import { formatDate, formatMoney, fullName } from "@/lib/format"

/** The signed-in user's payments, newest first: what they paid as requester and what they earn as worker. */
export function MyPayments() {
  const url = useUrlState()
  const { data: user } = useCurrentUser()
  const roleParam = url.get("role")
  const role = CONTRACT_ROLES.includes(roleParam as ContractRole) ? (roleParam as ContractRole) : undefined

  const params = { role, pageNumber: url.getPage(), pageSize: 25 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.payments.mine(params),
    queryFn: () => paymentsApi.mine(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={WalletIcon}
        title="Payments"
        description="What you paid for tasks you posted, and what you earn on tasks you worked on."
      />
      <Tabs value={role ?? "all"} onValueChange={(value) => url.set({ role: value === "all" ? null : value })}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="Requester">I paid</TabsTrigger>
          <TabsTrigger value="Worker">I earn</TabsTrigger>
        </TabsList>
      </Tabs>
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<WalletIcon />}
          title="No payments yet"
          description="A payment shows here once PayHere confirms it."
        />
      ) : (
        <div className="space-y-3" aria-busy={isFetching}>
          {data.records.map((item) => (
            <PaymentCard key={item.payment.id} item={item} userId={user?.id} />
          ))}
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </div>
      )}
    </div>
  )
}

/** One payment from the viewer's side: the requester sees what they paid, the worker what they get. */
function PaymentCard({
  item: { payment, task, requester, worker },
  userId,
}: {
  item: PaymentListItem
  userId?: string
}) {
  const asWorker = worker.id === userId
  const other = asWorker ? requester : worker
  const money = (amount: number) => formatMoney(amount, payment.currency)
  const done = asWorker
    ? payment.paidOutAt && `Paid out ${formatDate(payment.paidOutAt)}`
    : payment.refundedAt && `Refunded ${formatDate(payment.refundedAt)}`

  return (
    <Link
      href={`/contracts/${payment.contractId}`}
      className="group flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="min-w-0 space-y-1.5">
        <p className="font-medium text-pretty group-hover:underline group-hover:underline-offset-4">{task.title}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <UserAvatar user={other} className="size-4" />
            {asWorker ? "From" : "To"} {fullName(other)}
          </span>
          {payment.paidAt && <span>Paid {formatDate(payment.paidAt)}</span>}
          {done && <span>{done}</span>}
        </div>
      </div>
      <div className="flex items-center gap-3 sm:shrink-0">
        <div className="text-right">
          <span className="block font-semibold tabular-nums">{money(asWorker ? payment.payout : payment.amount)}</span>
          <span className="block text-xs text-muted-foreground">{asWorker ? "You get" : "You paid"}</span>
        </div>
        <PaymentStatusBadge status={payment.status} />
      </div>
    </Link>
  )
}
