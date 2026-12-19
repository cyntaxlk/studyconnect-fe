import { api } from "@/lib/api/client"
import type {
  AdminAction,
  AdminReport,
  AdminUser,
  AdminUserListItem,
  Contract,
  ContractHistory,
  Guid,
  PagedResponse,
  PageQuery,
  ReportOutcome,
  ReportResolution,
  ReportStatus,
  ReportTargetType,
  Review,
  Task,
  UnreadCount,
} from "@/lib/api/types"

export interface AdminReportsQuery extends PageQuery {
  status?: ReportStatus
  targetType?: ReportTargetType
  targetId?: Guid
  reportedUserId?: Guid
  reporterId?: Guid
}

export interface AdminActionsQuery extends PageQuery {
  userId?: Guid
  taskId?: Guid
  contractId?: Guid
  reviewId?: Guid
  reportId?: Guid
  adminId?: Guid
}

const withReason = (reason: string) => ({ method: "POST" as const, body: { reason } })

export const adminApi = {
  users: (query: PageQuery & { search?: string; suspended?: boolean }) =>
    api<PagedResponse<AdminUserListItem>>("admin/users", { query: { ...query } }),
  user: (userId: Guid) => api<AdminUser>(`admin/users/${userId}`),
  suspendUser: (userId: Guid, reason: string) => api<AdminUser>(`admin/users/${userId}/suspend`, withReason(reason)),
  restoreUser: (userId: Guid, reason: string) => api<AdminUser>(`admin/users/${userId}/restore`, withReason(reason)),
  takeDownTask: (taskId: Guid, reason: string) => api<Task>(`admin/tasks/${taskId}/take-down`, withReason(reason)),
  restoreTask: (taskId: Guid, reason: string) => api<Task>(`admin/tasks/${taskId}/restore`, withReason(reason)),
  takeDownReview: (reviewId: Guid, reason: string) =>
    api<Review>(`admin/reviews/${reviewId}/take-down`, withReason(reason)),
  restoreReview: (reviewId: Guid, reason: string) =>
    api<Review>(`admin/reviews/${reviewId}/restore`, withReason(reason)),
  cancelContract: (contractId: Guid, reason: string) =>
    api<Contract>(`admin/contracts/${contractId}/cancel`, withReason(reason)),
  contractHistory: (contractId: Guid) => api<ContractHistory>(`admin/contracts/${contractId}/history`),
  reports: (query: AdminReportsQuery) => api<PagedResponse<AdminReport>>("admin/reports", { query: { ...query } }),
  openReportCount: () => api<UnreadCount>("admin/reports/open-count"),
  report: (reportId: Guid) => api<AdminReport>(`admin/reports/${reportId}`),
  resolveReport: (reportId: Guid, body: { outcome: ReportOutcome; reason: string }) =>
    api<ReportResolution>(`admin/reports/${reportId}/resolve`, { method: "POST", body }),
  actions: (query: AdminActionsQuery) => api<PagedResponse<AdminAction>>("admin/actions", { query: { ...query } }),
}
