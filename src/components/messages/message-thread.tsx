"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format, isSameDay, isToday, isYesterday } from "date-fns"
import { ArrowLeftIcon, ExternalLinkIcon, FlagIcon, LockIcon, SendIcon } from "lucide-react"
import Link from "next/link"
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react"

import { addNewestMessages, useConversationMessages } from "@/components/messages/use-conversation-messages"
import { ProposalStatusBadge } from "@/components/proposals/proposal-status-badge"
import { ReportDialog } from "@/components/reports/report-dialog"
import { ErrorState } from "@/components/shared/states"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCurrentUser } from "@/hooks/use-current-user"
import { conversationsApi } from "@/lib/api/conversations"
import { queryKeys } from "@/lib/api/query-keys"
import type { Conversation, Message } from "@/lib/api/types"
import { formatTime, fullName } from "@/lib/format"
import { LIMITS } from "@/lib/validation"
import { cn } from "@/lib/utils"

function dayLabel(iso: string) {
  const date = new Date(iso)
  if (isToday(date)) return "Today"
  if (isYesterday(date)) return "Yesterday"
  return format(date, "EEEE, MMM d, yyyy")
}

export function MessageThread({ conversationId }: { conversationId: string }) {
  const { data: user } = useCurrentUser()
  const conversation = useQuery({
    queryKey: queryKeys.conversations.detail(conversationId),
    queryFn: () => conversationsApi.get(conversationId),
    refetchInterval: 30_000,
  })

  if (conversation.isPending || !user) return <ThreadSkeleton />
  if (conversation.error)
    return <ErrorState error={conversation.error} onRetry={conversation.refetch} className="m-4" />

  return <Thread conversation={conversation.data} userId={user.id} />
}

function Thread({ conversation, userId }: { conversation: Conversation; userId: string }) {
  const queryClient = useQueryClient()
  const { messages, isPending, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useConversationMessages(conversation.id)
  const other = conversation.worker.id === userId ? conversation.requester : conversation.worker
  const scrollRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)
  const newestId = messages.at(-1)?.id

  // Follow new messages while the reader is at the bottom; leave them alone while they read back.
  useLayoutEffect(() => {
    const el = scrollRef.current
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight
  }, [newestId])

  // Mark read when something new from the other side is on screen.
  const newestFromOther = [...messages].reverse().find((m) => m.senderId !== userId)?.id
  const markRead = useMutation({
    mutationFn: () => conversationsApi.markRead(conversation.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.unreadCount })
      queryClient.invalidateQueries({ queryKey: queryKeys.conversations.inboxes })
    },
  })
  const { mutate: markReadNow } = markRead
  useEffect(() => {
    if (newestFromOther) markReadNow()
  }, [newestFromOther, markReadNow])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b px-3 py-2.5 sm:px-4">
        <Button variant="ghost" size="icon-sm" asChild className="lg:hidden">
          <Link href="/messages" aria-label="Back to inbox">
            <ArrowLeftIcon />
          </Link>
        </Button>
        <UserAvatar user={other} />
        <div className="min-w-0 flex-1">
          <Link href={`/users/${other.id}`} className="block truncate text-sm font-medium hover:underline">
            {fullName(other)}
          </Link>
          <Link
            href={`/tasks/${conversation.task.id}`}
            className="flex items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground"
          >
            <span className="truncate">{conversation.task.title}</span>
            <ExternalLinkIcon className="size-3 shrink-0" />
          </Link>
        </div>
        <ProposalStatusBadge status={conversation.proposalStatus} />
      </header>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-4"
        onScroll={(e) => {
          const el = e.currentTarget
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80
        }}
      >
        {isPending ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <>
            {hasNextPage && (
              <div className="mb-4 flex justify-center">
                <Button variant="outline" size="sm" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
                  {isFetchingNextPage && <Spinner />} Load earlier messages
                </Button>
              </div>
            )}
            {messages.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No messages yet. Say hello to {other.firstName}.
              </p>
            )}
            <MessageList messages={messages} userId={userId} />
          </>
        )}
      </div>

      {conversation.isOpen ? (
        <Composer
          conversationId={conversation.id}
          onSent={(message) => {
            stickToBottom.current = true
            queryClient.setQueryData(
              queryKeys.conversations.messages(conversation.id),
              (data: Parameters<typeof addNewestMessages>[0]) => addNewestMessages(data, [message]),
            )
            queryClient.invalidateQueries({ queryKey: queryKeys.conversations.inboxes })
          }}
        />
      ) : (
        <div className="flex items-center gap-2 border-t bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          <LockIcon className="size-4" /> This conversation is closed: its proposal is no longer pending or accepted.
        </div>
      )}
    </div>
  )
}

function MessageList({ messages, userId }: { messages: Message[]; userId: string }) {
  return (
    <ol className="space-y-1.5">
      {messages.map((message, index) => {
        const previous = messages[index - 1]
        const newDay = !previous || !isSameDay(new Date(previous.sentAt), new Date(message.sentAt))
        const mine = message.senderId === userId
        const grouped = !newDay && previous?.senderId === message.senderId
        return (
          <Fragment key={message.id}>
            {newDay && (
              <li className="py-3 text-center text-xs text-muted-foreground" aria-hidden>
                {dayLabel(message.sentAt)}
              </li>
            )}
            <li
              className={cn(
                "group flex items-center gap-1",
                mine ? "justify-end" : "justify-start",
                !grouped && "pt-1.5",
              )}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3 py-2 text-sm sm:max-w-[70%]",
                  mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted",
                )}
              >
                <p className="break-words whitespace-pre-wrap">{message.body}</p>
                <time
                  dateTime={message.sentAt}
                  className={cn(
                    "mt-0.5 block text-right text-[10px]",
                    mine ? "text-primary-foreground/70" : "text-muted-foreground",
                  )}
                >
                  {formatTime(message.sentAt)}
                </time>
              </div>
              {!mine && (
                <ReportDialog
                  targetType="Message"
                  targetId={message.id}
                  trigger={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
                    >
                      <FlagIcon />
                      <span className="sr-only">Report this message</span>
                    </Button>
                  }
                />
              )}
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

function Composer({ conversationId, onSent }: { conversationId: string; onSent: (message: Message) => void }) {
  const [body, setBody] = useState("")
  const send = useMutation({
    mutationFn: (text: string) => conversationsApi.send(conversationId, text),
    onSuccess: (message) => {
      setBody("")
      onSent(message)
    },
  })
  const text = body.trim()
  const tooLong = body.length > LIMITS.longTextMax

  function submit() {
    if (!text || tooLong || send.isPending) return
    send.mutate(text)
  }

  return (
    <form
      className="flex items-end gap-2 border-t p-3"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
        rows={1}
        placeholder="Write a message"
        aria-label="Message"
        aria-invalid={tooLong}
        className="max-h-40 min-h-9 resize-none"
      />
      <Button type="submit" size="icon" disabled={!text || tooLong || send.isPending} aria-label="Send">
        {send.isPending ? <Spinner /> : <SendIcon />}
      </Button>
    </form>
  )
}

function ThreadSkeleton() {
  return (
    <div className="flex h-full flex-col" aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Skeleton className="size-8 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
      <div className="flex-1 space-y-3 p-4">
        <Skeleton className="h-10 w-2/3 rounded-2xl" />
        <Skeleton className="ml-auto h-10 w-1/2 rounded-2xl" />
        <Skeleton className="h-10 w-3/5 rounded-2xl" />
      </div>
    </div>
  )
}
