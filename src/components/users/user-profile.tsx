"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { MessageSquareQuoteIcon, PencilIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { ReviewCard } from "@/components/reviews/review-card"
import { Pager } from "@/components/shared/pager"
import { RatingSummaryText } from "@/components/shared/star-rating"
import { EmptyState, ErrorState, ListSkeleton, PageSkeleton } from "@/components/shared/states"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import type { ContractRole, Review, UserProfile as Profile } from "@/lib/api/types"
import { usersApi } from "@/lib/api/users"
import { formatDate, fullName } from "@/lib/format"

/** A public profile: bio, ratings as a worker and as a requester (kept apart), and the reviews behind them. */
export function UserProfile({
  userId,
  headerActions,
  reviewActions,
}: {
  userId: string
  headerActions?: (profile: Profile, isSelf: boolean) => React.ReactNode
  reviewActions?: (review: Review) => React.ReactNode
}) {
  const { data: me } = useCurrentUser()
  const {
    data: profile,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.users.profile(userId),
    queryFn: () => usersApi.profile(userId),
  })
  const [role, setRole] = useState<ContractRole>("Worker")
  const [pageNumber, setPageNumber] = useState(0)

  const params = { role, pageNumber, pageSize: 10 }
  const reviews = useQuery({
    queryKey: queryKeys.users.reviews(userId, params),
    queryFn: () => usersApi.reviews(userId, params),
    placeholderData: keepPreviousData,
  })

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const isSelf = me?.id === profile.id

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardContent className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <UserAvatar user={profile} className="size-14 [&_[data-slot=avatar-fallback]]:text-lg" />
              <div>
                <h1 className="text-xl font-semibold">{fullName(profile)}</h1>
                <p className="text-sm text-muted-foreground">Member since {formatDate(profile.memberSince)}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {isSelf && (
                <Button variant="outline" size="sm" asChild>
                  <Link href="/settings">
                    <PencilIcon /> Edit profile
                  </Link>
                </Button>
              )}
              {headerActions?.(profile, isSelf)}
            </div>
          </div>
          {profile.bio ? (
            <p className="text-sm break-words whitespace-pre-wrap">{profile.bio}</p>
          ) : (
            <p className="text-sm text-muted-foreground">{isSelf ? "Add a bio in your settings." : "No bio yet."}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border p-3">
              <p className="mb-1 text-xs text-muted-foreground">As a worker</p>
              <RatingSummaryText average={profile.asWorker.average} count={profile.asWorker.count} />
            </div>
            <div className="rounded-lg border p-3">
              <p className="mb-1 text-xs text-muted-foreground">As a requester</p>
              <RatingSummaryText average={profile.asRequester.average} count={profile.asRequester.count} />
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">Reviews</h2>
          <Tabs
            value={role}
            onValueChange={(value) => {
              setRole(value as ContractRole)
              setPageNumber(0)
            }}
          >
            <TabsList>
              <TabsTrigger value="Worker">As worker ({profile.asWorker.count})</TabsTrigger>
              <TabsTrigger value="Requester">As requester ({profile.asRequester.count})</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        {reviews.isPending ? (
          <ListSkeleton rows={2} />
        ) : reviews.error ? (
          <ErrorState error={reviews.error} onRetry={reviews.refetch} />
        ) : reviews.data.records.length === 0 ? (
          <EmptyState icon={<MessageSquareQuoteIcon />} title="No reviews yet" />
        ) : (
          <div className="space-y-3" aria-busy={reviews.isFetching}>
            {reviews.data.records.map((review) => (
              <ReviewCard key={review.id} review={review} actions={reviewActions?.(review)} />
            ))}
            <Pager page={reviews.data} onPageChange={setPageNumber} isFetching={reviews.isFetching} />
          </div>
        )}
      </section>
    </div>
  )
}
