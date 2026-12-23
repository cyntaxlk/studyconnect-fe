import type {
  AdminActionType,
  ContractStatus,
  NotificationType,
  PaymentStatus,
  ProposalStatus,
  ReportOutcome,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  TaskSort,
  TaskStatus,
} from "@/lib/api/types"

/** The colour family a status is shown in. */
export type Tone = "neutral" | "info" | "success" | "warning" | "danger" | "muted"

export const taskStatusLabel: Record<TaskStatus, string> = {
  Draft: "Draft",
  Open: "Open",
  InProgress: "In progress",
  Completed: "Completed",
  Cancelled: "Cancelled",
  Expired: "Expired",
}

export const taskStatusTone: Record<TaskStatus, Tone> = {
  Draft: "neutral",
  Open: "info",
  InProgress: "warning",
  Completed: "success",
  Cancelled: "muted",
  Expired: "muted",
}

export const taskSortLabel: Record<TaskSort, string> = {
  Newest: "Newest",
  DeadlineSoonest: "Deadline soonest",
  BudgetHighest: "Highest budget",
  BudgetLowest: "Lowest budget",
}

export const proposalStatusLabel: Record<ProposalStatus, string> = {
  Pending: "Pending",
  Accepted: "Accepted",
  Declined: "Declined",
  Withdrawn: "Withdrawn",
  Closed: "Closed",
}

export const proposalStatusTone: Record<ProposalStatus, Tone> = {
  Pending: "info",
  Accepted: "success",
  Declined: "danger",
  Withdrawn: "muted",
  Closed: "muted",
}

export const contractStatusLabel: Record<ContractStatus, string> = {
  Active: "Active",
  Delivered: "Delivered",
  Completed: "Completed",
  Cancelled: "Cancelled",
}

export const contractStatusTone: Record<ContractStatus, Tone> = {
  Active: "info",
  Delivered: "warning",
  Completed: "success",
  Cancelled: "muted",
}

export const reportReasonLabel: Record<ReportReason, string> = {
  Spam: "Spam",
  Scam: "Scam or fraud",
  Harassment: "Harassment",
  Inappropriate: "Inappropriate content",
  Cheating: "Academic dishonesty",
  WorkNotAsAgreed: "Work not as agreed",
  Unresponsive: "Unresponsive",
  Other: "Something else",
}

export const reportTargetLabel: Record<ReportTargetType, string> = {
  Task: "Task",
  Review: "Review",
  Message: "Message",
  User: "Account",
  Contract: "Contract dispute",
}

export const reportStatusLabel: Record<ReportStatus, string> = {
  Open: "Open",
  Resolved: "Resolved",
}

export const reportStatusTone: Record<ReportStatus, Tone> = {
  Open: "warning",
  Resolved: "success",
}

export const reportOutcomeLabel: Record<ReportOutcome, string> = {
  ActionTaken: "Action taken",
  NoAction: "No action needed",
}

export const adminActionLabel: Record<AdminActionType, string> = {
  SuspendUser: "Suspended account",
  RestoreUser: "Restored account",
  TakeDownTask: "Took down task",
  RestoreTask: "Restored task",
  TakeDownReview: "Took down review",
  RestoreReview: "Restored review",
  CancelContract: "Cancelled contract",
  ResolveReport: "Resolved report",
  RefundPayment: "Refunded payment",
  RecordRefund: "Recorded refund",
  RecordPayout: "Recorded payout",
}

/** A paid contract's payment state while it runs, shown beside its status. */
export const contractPaymentLabel = { awaiting: "Awaiting payment", paid: "Paid" } as const

export const contractPaymentTone: Record<keyof typeof contractPaymentLabel, Tone> = {
  awaiting: "warning",
  paid: "info",
}

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  Pending: "Not finished",
  Paid: "Paid",
  PayoutDue: "Payout due",
  PaidOut: "Paid out",
  RefundDue: "Refund due",
  Refunding: "Refund in progress",
  Refunded: "Refunded",
  ChargedBack: "Charged back",
}

export const paymentStatusTone: Record<PaymentStatus, Tone> = {
  Pending: "neutral",
  Paid: "info",
  PayoutDue: "warning",
  PaidOut: "success",
  RefundDue: "warning",
  Refunding: "warning",
  Refunded: "success",
  ChargedBack: "danger",
}

export const notificationText: Record<NotificationType, (actor: string, task: string) => string> = {
  ProposalReceived: (actor, task) => `${actor} sent a proposal on “${task}”.`,
  ProposalAccepted: (actor, task) => `${actor} accepted your proposal on “${task}”.`,
  DeliveryReceived: (actor, task) => `${actor} delivered work on “${task}”. Review it.`,
  ChangesRequested: (actor, task) => `${actor} asked for changes on “${task}”.`,
  TaskTakenDown: (_actor, task) => `Your task “${task}” was taken down by a moderator.`,
  ContractCancelled: (_actor, task) => `A moderator cancelled the contract for “${task}”.`,
  ReviewTakenDown: (_actor, task) => `Your review on “${task}” was taken down by a moderator.`,
  ReportResolved: () => "A report you sent was reviewed.",
  PaymentRefunded: (_actor, task) => `Your payment for “${task}” was refunded.`,
  PayoutSent: (_actor, task) => `Your payout for “${task}” was sent.`,
}
