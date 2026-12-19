"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PencilIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import type { ContractViewer } from "@/components/contracts/contract-detail"
import { ReviewForm } from "@/components/reviews/review-form"
import { Stars } from "@/components/shared/star-rating"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { contractsApi, reviewsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import type { Contract, ContractReview, ReviewFields } from "@/lib/api/types"
import { formatDate, fullName } from "@/lib/format"

/** On a completed contract, each side reviews the other once and can edit their review later. */
export function ContractReviews({ contract, viewer }: { contract: Contract; viewer: ContractViewer }) {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  useResetOnHide(() => setEditing(false))

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.contracts.detail(contract.id) })
    queryClient.invalidateQueries({ queryKey: ["users"] })
  }
  const submit = useMutation({
    mutationFn: (fields: ReviewFields) => contractsApi.review(contract.id, fields),
    meta: { toastError: false },
    onSuccess: () => {
      refresh()
      toast.success("Review posted.")
    },
  })
  const update = useMutation({
    mutationFn: ({ reviewId, fields }: { reviewId: string; fields: ReviewFields }) =>
      reviewsApi.update(reviewId, fields),
    meta: { toastError: false },
    onSuccess: () => {
      refresh()
      setEditing(false)
      toast.success("Review updated.")
    },
  })

  if (contract.status !== "Completed") return null

  const myId = viewer === "worker" ? contract.worker.id : viewer === "requester" ? contract.requester.id : null
  const other = viewer === "worker" ? contract.requester : contract.worker
  const mine = contract.reviews.find((r) => r.reviewerId === myId)
  const theirs = contract.reviews.find((r) => r.reviewerId !== myId)

  return (
    <section className="space-y-3">
      <h2 className="font-semibold">Reviews</h2>
      {viewer !== "other" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your review of {fullName(other)}</CardTitle>
            {!mine && (
              <CardDescription>
                Rate them as a {viewer === "worker" ? "requester" : "worker"}. It&apos;s public at once.
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            {!mine ? (
              <ReviewForm submitLabel="Post review" onSubmit={(fields) => submit.mutateAsync(fields)} />
            ) : editing ? (
              <ReviewForm
                initial={{ rating: mine.rating, comment: mine.comment }}
                submitLabel="Save review"
                onCancel={() => setEditing(false)}
                onSubmit={(fields) => update.mutateAsync({ reviewId: mine.id, fields })}
              />
            ) : (
              <ReviewBody
                review={mine}
                action={
                  <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    <PencilIcon /> Edit
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {viewer === "other" ? "Reviews on this contract" : `${fullName(other)}'s review of you`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {theirs ? <ReviewBody review={theirs} /> : <p className="text-sm text-muted-foreground">No review yet.</p>}
        </CardContent>
      </Card>
    </section>
  )
}

function ReviewBody({ review, action }: { review: ContractReview; action?: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Stars value={review.rating} className="[&_svg]:size-4" />
        <span className="text-xs text-muted-foreground">
          {formatDate(review.createdAt)}
          {review.modifiedAt && " · edited"}
        </span>
      </div>
      {review.comment ? (
        <p className="text-sm break-words whitespace-pre-wrap">{review.comment}</p>
      ) : (
        <p className="text-sm text-muted-foreground">No comment.</p>
      )}
      {action}
    </div>
  )
}
