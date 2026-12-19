import Link from "next/link"

import { Stars } from "@/components/shared/star-rating"
import { UserLink } from "@/components/shared/user-link"
import type { Review } from "@/lib/api/types"
import { formatDate } from "@/lib/format"

/** A public review: who wrote it, for which task, the stars and the words. */
export function ReviewCard({ review, actions }: { review: Review; actions?: React.ReactNode }) {
  return (
    <article className="space-y-2 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <UserLink user={review.reviewer} />
        <div className="flex items-center gap-2">
          <Stars value={review.rating} />
          <time className="text-xs text-muted-foreground" dateTime={review.createdAt}>
            {formatDate(review.createdAt)}
          </time>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        For{" "}
        <Link
          href={`/tasks/${review.task.id}`}
          className="hover:text-foreground hover:underline hover:underline-offset-4"
        >
          {review.task.title}
        </Link>
        {review.modifiedAt && " · edited"}
      </p>
      {review.comment && <p className="text-sm break-words whitespace-pre-wrap">{review.comment}</p>}
      {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
    </article>
  )
}
