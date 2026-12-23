import type { Guid } from "@/lib/api/types"

/**
 * Query keys, grouped by area so a change can invalidate everything it touches with one prefix
 * (for example `queryKeys.tasks.all` after a task changes).
 */
export const queryKeys = {
  me: ["me"] as const,
  categories: ["categories"] as const,
  users: {
    all: ["users"] as const,
    profile: (userId: Guid) => ["users", userId, "profile"] as const,
    reviews: (userId: Guid, params: object) => ["users", userId, "reviews", params] as const,
  },
  tasks: {
    all: ["tasks"] as const,
    browse: (params: object) => ["tasks", "browse", params] as const,
    mine: (params: object) => ["tasks", "mine", params] as const,
    detail: (taskId: Guid) => ["tasks", "detail", taskId] as const,
    proposals: (taskId: Guid, params: object) => ["tasks", "detail", taskId, "proposals", params] as const,
  },
  proposals: {
    all: ["proposals"] as const,
    mine: (params: object) => ["proposals", "mine", params] as const,
    detail: (proposalId: Guid) => ["proposals", "detail", proposalId] as const,
  },
  contracts: {
    all: ["contracts"] as const,
    mine: (params: object) => ["contracts", "mine", params] as const,
    detail: (contractId: Guid) => ["contracts", "detail", contractId] as const,
  },
  payments: {
    all: ["payments"] as const,
    mine: (params: object) => ["payments", "mine", params] as const,
  },
  reviews: {
    all: ["reviews"] as const,
    detail: (reviewId: Guid) => ["reviews", reviewId] as const,
  },
  conversations: {
    all: ["conversations"] as const,
    inboxes: ["conversations", "inbox"] as const,
    inbox: (params: object) => ["conversations", "inbox", params] as const,
    unreadCount: ["conversations", "unread-count"] as const,
    detail: (conversationId: Guid) => ["conversations", "detail", conversationId] as const,
    messages: (conversationId: Guid) => ["conversations", "messages", conversationId] as const,
    forProposal: (proposalId: Guid) => ["conversations", "for-proposal", proposalId] as const,
  },
  notifications: {
    all: ["notifications"] as const,
    list: (params: object) => ["notifications", "list", params] as const,
    unreadCount: ["notifications", "unread-count"] as const,
  },
  reports: {
    all: ["reports"] as const,
    mine: (params: object) => ["reports", "mine", params] as const,
  },
  admin: {
    all: ["admin"] as const,
    users: (params: object) => ["admin", "users", params] as const,
    user: (userId: Guid) => ["admin", "user", userId] as const,
    reports: (params: object) => ["admin", "reports", params] as const,
    report: (reportId: Guid) => ["admin", "report", reportId] as const,
    openReportCount: ["admin", "open-report-count"] as const,
    contractHistory: (contractId: Guid) => ["admin", "contract-history", contractId] as const,
    actions: (params: object) => ["admin", "actions", params] as const,
    payments: (params: object) => ["admin", "payments", params] as const,
  },
}
