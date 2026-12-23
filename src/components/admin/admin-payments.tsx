"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { CreditCardIcon } from "lucide-react"
import Link from "next/link"

import { PaymentButtons } from "@/components/admin/admin-buttons"
import { CountBadge } from "@/components/layout/count-badge"
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge"
import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlState } from "@/hooks/use-url-state"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import type { ContractTask, Payment, PaymentStatus, UserSummary } from "@/lib/api/types"
import { formatDateTime, formatMoney, fullName } from "@/lib/format"

type Tab = "PayoutDue" | "RefundDue" | "Refunding" | "ChargedBack" | "all"

/** One tab per status that waits on an admin, and what the admin does there. Those lists come oldest first. */
const TABS: { value: Tab; label: string; hint: string; empty: string }[] = [
  {
    value: "PayoutDue",
    label: "Payouts due",
    hint: "Approved work: transfer the payout to the worker's bank, then record the transfer.",
    empty: "No worker is waiting for a payout.",
  },
  {
    value: "RefundDue",
    label: "Refunds due",
    hint: "Cancelled after payment: refund the amount through PayHere, or refund it in PayHere's portal and record it.",
    empty: "No requester is waiting for a refund.",
  },
  {
    value: "Refunding",
    label: "Refunds to check",
    hint: "PayHere has not confirmed these refunds. Check its portal, then record each refund.",
    empty: "No refund is waiting for a check.",
  },
  {
    value: "ChargedBack",
    label: "Chargebacks",
    hint: "The card holder's bank took the money back. Follow up with PayHere outside the app.",
    empty: "No chargebacks.",
  },
  { value: "all", label: "All", hint: "Every payment PayHere confirmed, newest first.", empty: "No payments yet." },
]

const PAGE_SIZE = 20

export function AdminPayments() {
  const url = useUrlState()
  const tab = TABS.find((t) => t.value === url.get("status")) ?? TABS[0]
  const params = {
    status: tab.value === "all" ? undefined : tab.value,
    pageNumber: url.getPage(),
    pageSize: PAGE_SIZE,
  }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.admin.payments(params),
    queryFn: () => adminApi.payments(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CreditCardIcon}
        title="Payments"
        description="Money held for contracts: pay workers out and refund requesters."
      />
      <div className="space-y-2">
        <div className="-mx-1 overflow-x-auto px-1">
          <Tabs
            value={tab.value}
            onValueChange={(value) => url.set({ status: value === TABS[0].value ? null : value })}
          >
            <TabsList>
              {TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value} className="gap-1.5">
                  {t.label}
                  {t.value !== "all" && <StatusCount status={t.value} />}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <p className="text-sm text-muted-foreground">{tab.hint}</p>
      </div>
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState icon={<CreditCardIcon />} title="Nothing here" description={tab.empty} />
      ) : (
        <>
          <ul className="divide-y rounded-xl border bg-card" aria-busy={isFetching}>
            {data.records.map((item) => (
              <li key={item.payment.id}>
                <AdminPaymentRow {...item} />
              </li>
            ))}
          </ul>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}

/** How many payments wait in a status. The API has no count endpoint, so this reads the total of a one-row page. */
function StatusCount({ status }: { status: PaymentStatus }) {
  const params = { status, pageNumber: 0, pageSize: 1 }
  const { data: count } = useQuery({
    queryKey: queryKeys.admin.payments(params),
    queryFn: () => adminApi.payments(params),
    select: (page) => page.totalRecords,
  })
  return <CountBadge count={count} />
}

/** A payment as an admin needs it: who paid whom, how much, PayHere's references, and what is left to do. */
export function AdminPaymentRow({
  payment,
  task,
  requester,
  worker,
}: {
  payment: Payment
  /** Left out where the task is already on the page (a contract's history). */
  task?: ContractTask
  requester: UserSummary
  worker: UserSummary
}) {
  const money = (amount: number) => formatMoney(amount, payment.currency)
  const facts = [
    payment.paidAt && `Paid ${formatDateTime(payment.paidAt)}`,
    payment.method && payment.gatewayPaymentId
      ? `${payment.method} · PayHere ${payment.gatewayPaymentId}`
      : payment.gatewayPaymentId && `PayHere ${payment.gatewayPaymentId}`,
    payment.paidOutAt && `Paid out ${formatDateTime(payment.paidOutAt)}`,
    payment.payoutReference && `Payout ref. ${payment.payoutReference}`,
    payment.refundedAt && `Refunded ${formatDateTime(payment.refundedAt)}`,
    payment.refundReference && `Refund ref. ${payment.refundReference}`,
    payment.chargedBackAt && `Charged back ${formatDateTime(payment.chargedBackAt)}`,
  ].filter((fact): fact is string => !!fact)

  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        {task && (
          <Link
            href={`/admin/contracts/${payment.contractId}`}
            className="block text-sm font-medium text-pretty hover:underline hover:underline-offset-4"
          >
            {task.title}
          </Link>
        )}
        <p className="text-sm text-muted-foreground">
          {fullName(requester)} paid <span className="font-medium text-foreground">{money(payment.amount)}</span>
          {" · "}
          {fullName(worker)} gets <span className="font-medium text-foreground">{money(payment.payout)}</span>
          {payment.commission > 0 && ` · commission ${money(payment.commission)}`}
          {payment.serviceFee > 0 && ` · service fee ${money(payment.serviceFee)}`}
        </p>
        {facts.length > 0 && <p className="text-xs break-words text-muted-foreground">{facts.join(" · ")}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <PaymentStatusBadge status={payment.status} />
        <PaymentButtons payment={payment} requester={requester} worker={worker} />
      </div>
    </div>
  )
}
