"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  BanknoteIcon,
  BellIcon,
  CheckCheckIcon,
  CircleSlashIcon,
  FlagIcon,
  HandshakeIcon,
  InboxIcon,
  type LucideIcon,
  MessageSquareWarningIcon,
  PackageIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
} from "lucide-react"
import Link from "next/link"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUnreadNotificationCount } from "@/hooks/use-unread-counts"
import { useUrlState } from "@/hooks/use-url-state"
import { notificationsApi } from "@/lib/api/notifications"
import { queryKeys } from "@/lib/api/query-keys"
import type { Notification, NotificationType } from "@/lib/api/types"
import { formatDateTime, formatRelative, fullName } from "@/lib/format"
import { notificationText } from "@/lib/labels"
import { cn } from "@/lib/utils"

const icons: Record<NotificationType, LucideIcon> = {
  ProposalReceived: InboxIcon,
  ProposalAccepted: HandshakeIcon,
  DeliveryReceived: PackageIcon,
  ChangesRequested: MessageSquareWarningIcon,
  TaskTakenDown: ShieldAlertIcon,
  ContractCancelled: CircleSlashIcon,
  ReviewTakenDown: ShieldAlertIcon,
  ReportResolved: FlagIcon,
  PaymentRefunded: RotateCcwIcon,
  PayoutSent: BanknoteIcon,
}

/** Where a notification leads: the thing that needs the reader's attention. */
function targetOf(n: Notification): string {
  switch (n.type) {
    case "ReportResolved":
      return "/reports"
    case "ProposalReceived":
    case "TaskTakenDown":
      return n.task ? `/tasks/${n.task.id}` : "/my-tasks"
    default:
      if (n.contractId) return `/contracts/${n.contractId}`
      return n.task ? `/tasks/${n.task.id}` : "/dashboard"
  }
}

export function NotificationList() {
  const url = useUrlState()
  const queryClient = useQueryClient()
  const unreadOnly = url.get("filter") === "unread"
  const params = { unreadOnly, pageNumber: url.getPage(), pageSize: 25 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.notifications.list(params),
    queryFn: () => notificationsApi.list(params),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  })
  const { data: unreadCount } = useUnreadNotificationCount()

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all })
  const markRead = useMutation({ mutationFn: notificationsApi.markRead, onSuccess: refresh })
  const markAll = useMutation({ mutationFn: notificationsApi.markAllRead, onSuccess: refresh })

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        icon={BellIcon}
        title="Notifications"
        description="Things that need you: new proposals, accepted offers, deliveries, payments and moderators' decisions."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAll.mutate()}
            disabled={!unreadCount || markAll.isPending}
          >
            {markAll.isPending ? <Spinner /> : <CheckCheckIcon />} Mark all read
          </Button>
        }
      />
      <Tabs value={unreadOnly ? "unread" : "all"} onValueChange={(v) => url.set({ filter: v === "unread" ? v : null })}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="unread">Unread{unreadCount ? ` (${unreadCount})` : ""}</TabsTrigger>
        </TabsList>
      </Tabs>

      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<BellIcon />}
          title={unreadOnly ? "You're all caught up" : "No notifications yet"}
          description="Notifications are kept for 90 days."
        />
      ) : (
        <>
          <ul className="divide-y overflow-hidden rounded-xl border bg-card" aria-busy={isFetching}>
            {data.records.map((n) => {
              const Icon = icons[n.type]
              const unread = !n.readAt
              return (
                <li key={n.id}>
                  <Link
                    href={targetOf(n)}
                    onClick={() => unread && markRead.mutate(n.id)}
                    className={cn(
                      "flex gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50",
                      unread && "bg-primary/[0.03]",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-full border",
                        unread ? "border-primary/30 text-primary" : "text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm", unread ? "font-medium" : "text-muted-foreground")}>
                        {notificationText[n.type](n.actor ? fullName(n.actor) : "Someone", n.task?.title ?? "a task")}
                      </p>
                      <time
                        className="text-xs text-muted-foreground"
                        dateTime={n.createdAt}
                        title={formatDateTime(n.createdAt)}
                      >
                        {formatRelative(n.createdAt)}
                      </time>
                    </div>
                    {unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                  </Link>
                </li>
              )
            })}
          </ul>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}
