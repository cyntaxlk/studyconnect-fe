import { api } from "@/lib/api/client"
import type { Guid, Notification, PagedResponse, PageQuery, UnreadCount } from "@/lib/api/types"

export const notificationsApi = {
  list: (query: PageQuery & { unreadOnly?: boolean }) =>
    api<PagedResponse<Notification>>("notifications", { query: { ...query } }),
  unreadCount: () => api<UnreadCount>("notifications/unread-count"),
  markRead: (notificationId: Guid) => api<void>(`notifications/${notificationId}/read`, { method: "POST" }),
  markAllRead: () => api<void>("notifications/read-all", { method: "POST" }),
  unsubscribe: (token: string) => api<void>("notifications/unsubscribe", { method: "POST", body: { token } }),
}
