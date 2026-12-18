"use client"

import { useQuery } from "@tanstack/react-query"

import { adminApi } from "@/lib/api/admin"
import { conversationsApi } from "@/lib/api/conversations"
import { notificationsApi } from "@/lib/api/notifications"
import { queryKeys } from "@/lib/api/query-keys"

/** The API has no push yet: the counts are polled, and only while the tab is visible. */
const POLL_MS = 30_000

export function useUnreadMessageCount() {
  return useQuery({
    queryKey: queryKeys.conversations.unreadCount,
    queryFn: conversationsApi.unreadCount,
    refetchInterval: POLL_MS,
    select: (data) => data.count,
  })
}

export function useUnreadNotificationCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: notificationsApi.unreadCount,
    refetchInterval: POLL_MS,
    select: (data) => data.count,
  })
}

export function useOpenReportCount(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.admin.openReportCount,
    queryFn: adminApi.openReportCount,
    refetchInterval: 60_000,
    enabled,
    select: (data) => data.count,
  })
}
