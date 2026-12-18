"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { MessagesSquareIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { CountBadge } from "@/components/layout/count-badge"
import { Pager } from "@/components/shared/pager"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { UserAvatar } from "@/components/shared/user-avatar"
import { useCurrentUser } from "@/hooks/use-current-user"
import { conversationsApi } from "@/lib/api/conversations"
import { queryKeys } from "@/lib/api/query-keys"
import type { Conversation } from "@/lib/api/types"
import { formatRelative, fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

/** The inbox: conversations with messages, most recent first. Polled, since the API has no push. */
export function ConversationList({ activeId }: { activeId?: string }) {
  const { data: user } = useCurrentUser()
  const [pageNumber, setPageNumber] = useState(0)
  const params = { pageNumber, pageSize: 30 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.conversations.inbox(params),
    queryFn: () => conversationsApi.inbox(params),
    placeholderData: keepPreviousData,
    refetchInterval: 15_000,
  })

  if (isPending) return <ListSkeleton rows={4} className="p-3" />
  if (error) return <ErrorState error={error} onRetry={refetch} className="m-3 border-0" />
  if (data.records.length === 0) {
    return (
      <EmptyState
        className="m-3 border-0"
        icon={<MessagesSquareIcon />}
        title="No messages yet"
        description="Every proposal has a conversation. Start one from a proposal or a contract."
      />
    )
  }

  return (
    <div>
      <ul className="divide-y">
        {data.records.map((conversation) => (
          <li key={conversation.id}>
            <ConversationRow conversation={conversation} userId={user?.id} active={conversation.id === activeId} />
          </li>
        ))}
      </ul>
      <div className="px-3 pb-3">
        <Pager page={data} onPageChange={setPageNumber} isFetching={isFetching} />
      </div>
    </div>
  )
}

function ConversationRow({
  conversation,
  userId,
  active,
}: {
  conversation: Conversation
  userId: string | undefined
  active: boolean
}) {
  const other = conversation.worker.id === userId ? conversation.requester : conversation.worker
  const last = conversation.lastMessage
  const unread = conversation.unreadCount > 0
  return (
    <Link
      href={`/messages/${conversation.id}`}
      aria-current={active ? "page" : undefined}
      className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-muted/50", active && "bg-muted")}
    >
      <UserAvatar user={other} className="size-9" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={cn("truncate text-sm", unread ? "font-semibold" : "font-medium")}>{fullName(other)}</p>
          {last && <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(last.sentAt)}</span>}
        </div>
        <p className="truncate text-xs text-muted-foreground">{conversation.task.title}</p>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p className={cn("truncate text-sm", unread ? "text-foreground" : "text-muted-foreground")}>
            {last ? `${last.senderId === userId ? "You: " : ""}${last.body}` : "No messages yet"}
          </p>
          <CountBadge count={conversation.unreadCount} />
        </div>
      </div>
    </Link>
  )
}
