"use client"

import { useInfiniteQuery, useQuery, useQueryClient, type InfiniteData } from "@tanstack/react-query"
import { useMemo } from "react"

import { conversationsApi } from "@/lib/api/conversations"
import { queryKeys } from "@/lib/api/query-keys"
import type { Message, PagedResponse } from "@/lib/api/types"

const PAGE_SIZE = 50
const POLL_MS = 5_000

type Pages = InfiniteData<PagedResponse<Message>, number>

/** Puts new messages at the front of the newest page, skipping any already there. */
export function addNewestMessages(data: Pages | undefined, messages: Message[]): Pages | undefined {
  if (!data || messages.length === 0) return data
  const known = new Set(data.pages.flatMap((page) => page.records.map((m) => m.id)))
  const fresh = messages.filter((m) => !known.has(m.id))
  if (fresh.length === 0) return data
  const [first, ...rest] = data.pages
  return {
    ...data,
    pages: [
      { ...first, records: [...fresh, ...first.records], totalRecords: first.totalRecords + fresh.length },
      ...rest,
    ],
  }
}

/**
 * A conversation's messages, oldest first. The API pages them newest first: earlier pages load on demand, and new ones
 * are polled with `after` (the newest sentAt held) and added to the front of the newest page.
 */
export function useConversationMessages(conversationId: string) {
  const queryClient = useQueryClient()
  const key = queryKeys.conversations.messages(conversationId)

  const history = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) =>
      conversationsApi.messages(conversationId, { pageNumber: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 0,
    getNextPageParam: (last) =>
      (last.pageNumber + 1) * last.pageSize < last.totalRecords ? last.pageNumber + 1 : undefined,
    staleTime: Infinity,
  })

  useQuery({
    queryKey: [...key, "poll"],
    enabled: history.isSuccess,
    refetchInterval: POLL_MS,
    queryFn: async () => {
      const current = queryClient.getQueryData<Pages>(key)
      const newest = current?.pages[0]?.records[0]?.sentAt
      const page = await conversationsApi.messages(conversationId, { after: newest, pageNumber: 0, pageSize: 100 })
      if (page.records.length > 0) {
        queryClient.setQueryData<Pages>(key, (data) => addNewestMessages(data, page.records))
        queryClient.invalidateQueries({ queryKey: queryKeys.conversations.inboxes })
      }
      return page.records.length
    },
  })

  const messages = useMemo(() => {
    const all = history.data?.pages.flatMap((page) => page.records) ?? []
    const seen = new Set<string>()
    const unique = all.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))
    return unique.reverse()
  }, [history.data])

  return { ...history, messages }
}
