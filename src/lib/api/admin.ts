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
  Payment,
  PaymentListItem,
  PaymentStatus,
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
  paymentId?: Guid
  adminId?: Guid
}

export interface AdminPaymentsQuery extends PageQuery {
  status?: PaymentStatus
  userId?: Guid
  contractId?: Guid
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
  /** Payments PayHere confirmed. The four statuses that wait on an admin come oldest first, the rest newest first. */
  payments: (query: AdminPaymentsQuery) =>
    api<PagedResponse<PaymentListItem>>("admin/payments", { query: { ...query } }),
  /** Refunds the payment's amount through PayHere; the reason is also sent to PayHere. */
  refundPayment: (paymentId: Guid, reason: string) =>
    api<Payment>(`admin/payments/${paymentId}/refund`, withReason(reason)),
  /** Records a refund made in PayHere's portal. */
  recordRefund: (paymentId: Guid, body: { reference: string; reason: string }) =>
    api<Payment>(`admin/payments/${paymentId}/record-refund`, { method: "POST", body }),
  /** Records the bank transfer that paid the worker. */
  recordPayout: (paymentId: Guid, body: { reference: string; reason: string }) =>
    api<Payment>(`admin/payments/${paymentId}/record-payout`, { method: "POST", body }),
  actions: (query: AdminActionsQuery) => api<PagedResponse<AdminAction>>("admin/actions", { query: { ...query } }),
}
