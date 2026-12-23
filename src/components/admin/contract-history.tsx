"use client"

import { useQuery } from "@tanstack/react-query"
import { ArrowLeftIcon, ExternalLinkIcon, MessagesSquareIcon } from "lucide-react"
import Link from "next/link"

import { ActionLog } from "@/components/admin/action-log"
import { AdminCancelContractButton, ReviewModerationButton } from "@/components/admin/admin-buttons"
import { AdminPaymentRow } from "@/components/admin/admin-payments"
import { ContractStatusBadge } from "@/components/contracts/contract-status-badge"
import { DeliveryTimeline } from "@/components/contracts/delivery-timeline"
import { ReviewCard } from "@/components/reviews/review-card"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { UserLink } from "@/components/shared/user-link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import { formatDateTime, formatMoney, pluralize } from "@/lib/format"

/** Everything about a contract, for settling a dispute: the proposal, deliveries, chat, reviews and the admin log. */
export function ContractHistory({ contractId }: { contractId: string }) {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: queryKeys.admin.contractHistory(contractId),
    queryFn: () => adminApi.contractHistory(contractId),
  })

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const { contract, proposal, conversation, messageCount, reviews } = data
  const open = contract.status === "Active" || contract.status === "Delivered"

  return (
    <div className="space-y-6">
      <Link
        href={`/admin?target=Contract`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Disputes
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <ContractStatusBadge status={contract.status} />
            <span className="text-xs text-muted-foreground">Contract history</span>
          </div>
          <h1 className="text-2xl font-semibold text-pretty">{contract.task.title}</h1>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/contracts/${contract.id}`}>
              <ExternalLinkIcon /> Contract page
            </Link>
          </Button>
          {open && <AdminCancelContractButton contractId={contract.id} paid={!!contract.paidAt} />}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>The proposal</CardTitle>
              <CardDescription>
                {formatMoney(proposal.price, proposal.currency)} · sent {formatDateTime(proposal.createdAt)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm break-words whitespace-pre-wrap">{proposal.message}</p>
            </CardContent>
          </Card>

          {contract.requiresPayment && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Payments</h2>
              {contract.payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {contract.awaitingPayment ? "The requester has not paid yet." : "Nothing was paid."}
                </p>
              ) : (
                <ul className="divide-y rounded-xl border bg-card">
                  {contract.payments.map((payment) => (
                    <li key={payment.id}>
                      <AdminPaymentRow payment={payment} requester={contract.requester} worker={contract.worker} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <DeliveryTimeline contract={contract} />

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">Neither side has reviewed the other.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="space-y-1">
                  {review.takenDownAt && (
                    <p className="text-xs text-destructive">
                      Taken down {formatDateTime(review.takenDownAt)}
                      {review.takedownReason && `: ${review.takedownReason}`}
                    </p>
                  )}
                  <ReviewCard
                    review={review}
                    actions={<ReviewModerationButton reviewId={review.id} takenDown={!!review.takenDownAt} />}
                  />
                </div>
              ))
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">What admins did</h2>
            <ActionLog
              filter={{ contractId: contract.id }}
              pageSize={10}
              emptyText="No admin has acted on this contract."
            />
          </section>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">Requester</p>
                <UserLink user={contract.requester} />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">Worker</p>
                <UserLink user={contract.worker} />
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Price</p>
                <p className="font-medium">{formatMoney(contract.price, contract.currency)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Started</p>
                <p>{formatDateTime(contract.startedAt)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Due</p>
                <p>{formatDateTime(contract.dueAt)}</p>
              </div>
              {contract.cancelledAt && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Cancelled {contract.cancelledByAdmin ? "by an admin" : ""} {formatDateTime(contract.cancelledAt)}
                  </p>
                  {contract.cancellationReason && (
                    <p className="break-words whitespace-pre-wrap">{contract.cancellationReason}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          {conversation && (
            <Button asChild variant="outline" className="w-full">
              <Link href={`/messages/${conversation.id}`}>
                <MessagesSquareIcon /> Read the conversation ({pluralize(messageCount, "message")})
              </Link>
            </Button>
          )}
        </aside>
      </div>
    </div>
  )
}
