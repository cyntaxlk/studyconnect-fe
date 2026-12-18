import { api } from "@/lib/api/client"
import type { Conversation, Guid, Message, PagedResponse, PageQuery, UnreadCount } from "@/lib/api/types"

export const conversationsApi = {
  inbox: (query: PageQuery) => api<PagedResponse<Conversation>>("conversations", { query: { ...query } }),
  unreadCount: () => api<UnreadCount>("conversations/unread-count"),
  get: (conversationId: Guid) => api<Conversation>(`conversations/${conversationId}`),
  /** Newest first; pass `after` (the newest sentAt held) to poll for new ones. */
  messages: (conversationId: Guid, query: PageQuery & { after?: string }) =>
    api<PagedResponse<Message>>(`conversations/${conversationId}/messages`, { query: { ...query } }),
  send: (conversationId: Guid, body: string) =>
    api<Message>(`conversations/${conversationId}/messages`, { method: "POST", body: { body } }),
  markRead: (conversationId: Guid) => api<void>(`conversations/${conversationId}/read`, { method: "POST" }),
}
