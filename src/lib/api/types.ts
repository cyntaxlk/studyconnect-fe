/**
 * Types mirroring the StudyConnect API's DTOs (StudyConnect.Application/Models).
 * JSON is camelCase, enums travel as their names, ids are GUID strings and timestamps ISO 8601 strings in UTC.
 */

export type Guid = string
export type IsoDateTime = string

// ---------- Enums ----------

export const TASK_STATUSES = ["Draft", "Open", "InProgress", "Completed", "Cancelled", "Expired"] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_SORTS = ["Newest", "DeadlineSoonest", "BudgetHighest", "BudgetLowest"] as const
export type TaskSort = (typeof TASK_SORTS)[number]

export const PROPOSAL_STATUSES = ["Pending", "Accepted", "Declined", "Withdrawn", "Closed"] as const
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number]

export const CONTRACT_STATUSES = ["Active", "Delivered", "Completed", "Cancelled"] as const
export type ContractStatus = (typeof CONTRACT_STATUSES)[number]

export const CONTRACT_ROLES = ["Requester", "Worker"] as const
export type ContractRole = (typeof CONTRACT_ROLES)[number]

export type DeliveryResponse = "Approved" | "ChangesRequested"

export type UserRole = "User" | "Admin"

export type NotificationType =
  | "ProposalReceived"
  | "ProposalAccepted"
  | "DeliveryReceived"
  | "ChangesRequested"
  | "TaskTakenDown"
  | "ContractCancelled"
  | "ReviewTakenDown"
  | "ReportResolved"
  | "PaymentRefunded"
  | "PayoutSent"

export const REPORT_TARGET_TYPES = ["Task", "Review", "Message", "User", "Contract"] as const
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number]

export const REPORT_REASONS = [
  "Spam",
  "Scam",
  "Harassment",
  "Inappropriate",
  "Cheating",
  "WorkNotAsAgreed",
  "Unresponsive",
  "Other",
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

/** Reasons only a dispute (a report on a contract) may use. */
export const DISPUTE_ONLY_REASONS: readonly ReportReason[] = ["WorkNotAsAgreed", "Unresponsive"]

export const REPORT_STATUSES = ["Open", "Resolved"] as const
export type ReportStatus = (typeof REPORT_STATUSES)[number]

export type ReportOutcome = "ActionTaken" | "NoAction"

export type AdminActionType =
  | "SuspendUser"
  | "RestoreUser"
  | "TakeDownTask"
  | "RestoreTask"
  | "TakeDownReview"
  | "RestoreReview"
  | "CancelContract"
  | "ResolveReport"
  | "RefundPayment"
  | "RecordRefund"
  | "RecordPayout"

/**
 * Where a contract's money is. `Pending` is a checkout nobody finished and is never listed; `Paid` is held by the platform
 * while the contract runs; then it is due to the worker (`PayoutDue`, `PaidOut`) or back to the requester (`RefundDue`,
 * `Refunding`, `Refunded`). `ChargedBack`: the card holder's bank took it back.
 */
export const PAYMENT_STATUSES = [
  "Pending",
  "Paid",
  "PayoutDue",
  "PaidOut",
  "RefundDue",
  "Refunding",
  "Refunded",
  "ChargedBack",
] as const
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number]

// ---------- Common ----------

export interface PagedResponse<T> {
  records: T[]
  totalRecords: number
  pageNumber: number
  pageSize: number
}

export interface PageQuery {
  pageNumber?: number
  pageSize?: number
}

export interface UserSummary {
  id: Guid
  firstName: string
  lastName: string
}

/** RFC 9457 problem details, as the API's GlobalExceptionHandler writes them. */
export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  /** Validation errors keyed by camelCase property path. */
  errors?: Record<string, string[]>
}

// ---------- Users and auth ----------

/**
 * The signed-in user's own account. Without `hasPassword` (an account made by signing in with Google) it signs in with
 * Google, and gets a password through Forgot password, not Change password. `signsInWithGoogle` says whether a Google
 * account is linked.
 */
export interface User {
  id: Guid
  email: string
  emailVerified: boolean
  emailNotifications: boolean
  firstName: string
  lastName: string
  bio: string | null
  role: UserRole
  createdAt: IsoDateTime
  hasPassword: boolean
  signsInWithGoogle: boolean
}

export interface RatingSummary {
  average: number | null
  count: number
}

export interface UserProfile {
  id: Guid
  firstName: string
  lastName: string
  bio: string | null
  memberSince: IsoDateTime
  asWorker: RatingSummary
  asRequester: RatingSummary
}

/** What the web app's session routes answer with; the tokens stay in httpOnly cookies. */
export interface SessionResponse {
  user: User
}

// ---------- Categories ----------

export interface Category {
  id: Guid
  name: string
  slug: string
  description: string | null
}

// ---------- Tasks ----------

export interface TaskCategory {
  id: Guid
  name: string
}

export interface Task {
  id: Guid
  title: string
  description: string
  category: TaskCategory
  budget: number
  currency: string
  deadline: IsoDateTime
  status: TaskStatus
  requester: UserSummary
  assignedWorker: UserSummary | null
  createdAt: IsoDateTime
  publishedAt: IsoDateTime | null
  closedAt: IsoDateTime | null
  takenDownAt: IsoDateTime | null
  takedownReason: string | null
}

export interface TaskListItem {
  id: Guid
  title: string
  descriptionPreview: string
  category: TaskCategory
  budget: number
  currency: string
  deadline: IsoDateTime
  status: TaskStatus
  requester: UserSummary
  createdAt: IsoDateTime
  publishedAt: IsoDateTime | null
  takenDownAt: IsoDateTime | null
}

export interface TaskFields {
  title: string
  description: string
  categoryId: Guid
  budget: number
  currency: string
  deadline: IsoDateTime
}

export interface CreateTaskRequest extends TaskFields {
  publish: boolean
}

// ---------- Proposals ----------

export interface ProposalTask {
  id: Guid
  title: string
  status: TaskStatus
  budget: number
  deadline: IsoDateTime
}

export interface Proposal {
  id: Guid
  task: ProposalTask
  worker: UserSummary
  price: number
  currency: string
  message: string
  status: ProposalStatus
  createdAt: IsoDateTime
  modifiedAt: IsoDateTime | null
  resolvedAt: IsoDateTime | null
  conversationId: Guid | null
}

export interface ProposalFields {
  price: number
  message: string
}

// ---------- Contracts ----------

export interface ContractTask {
  id: Guid
  title: string
}

export interface DeliveryFile {
  id: Guid
  fileName: string
  contentType: string
  size: number
  /** False once the content was deleted under the retention rule; downloads then answer 410. */
  available: boolean
}

export interface Delivery {
  id: Guid
  message: string
  submittedAt: IsoDateTime
  response: DeliveryResponse | null
  feedback: string | null
  respondedAt: IsoDateTime | null
  files: DeliveryFile[]
}

export interface ContractReview {
  id: Guid
  reviewerId: Guid
  rating: number
  comment: string | null
  createdAt: IsoDateTime
  modifiedAt: IsoDateTime | null
}

export interface Contract {
  id: Guid
  task: ContractTask
  proposalId: Guid
  requester: UserSummary
  worker: UserSummary
  price: number
  currency: string
  dueAt: IsoDateTime
  status: ContractStatus
  startedAt: IsoDateTime
  completedAt: IsoDateTime | null
  cancelledAt: IsoDateTime | null
  cancelledById: Guid | null
  cancelledByAdmin: boolean
  cancellationReason: string | null
  /** The requester pays through PayHere: true for contracts accepted while payments are on. */
  requiresPayment: boolean
  /**
   * Active and not paid yet: the worker cannot deliver, the requester pays with a checkout. False is no proof of payment
   * (it is false on a cancelled contract too): check `paidAt`.
   */
  awaitingPayment: boolean
  paidAt: IsoDateTime | null
  deliveries: Delivery[]
  reviews: ContractReview[]
  /** Every payment PayHere confirmed, oldest first: usually none or one, more if the requester paid twice. */
  payments: Payment[]
}

export interface ContractListItem {
  id: Guid
  task: ContractTask
  requester: UserSummary
  worker: UserSummary
  price: number
  currency: string
  dueAt: IsoDateTime
  status: ContractStatus
  startedAt: IsoDateTime
  awaitingPayment: boolean
}

export interface FileUploadField {
  name: string
  value: string
}

export interface FileUploadForm {
  url: string
  fields: FileUploadField[]
  expiresAt: IsoDateTime
}

export interface DeliveryFileUpload {
  file: DeliveryFile
  upload: FileUploadForm
}

export interface FileDownload {
  url: string
  expiresAt: IsoDateTime
}

// ---------- Payments ----------

/**
 * One payment for a contract. The requester pays `amount` (`price` + `serviceFee`); the worker gets `payout` (`price` -
 * `commission`). Rates are percentages, such as 5.
 */
export interface Payment {
  id: Guid
  contractId: Guid
  status: PaymentStatus
  currency: string
  price: number
  serviceFeePercent: number
  serviceFee: number
  amount: number
  commissionPercent: number
  commission: number
  payout: number
  /** PayHere's payment number. */
  gatewayPaymentId: string | null
  /** Such as "VISA". */
  method: string | null
  createdAt: IsoDateTime
  paidAt: IsoDateTime | null
  refundedAt: IsoDateTime | null
  refundReference: string | null
  paidOutAt: IsoDateTime | null
  payoutReference: string | null
  chargedBackAt: IsoDateTime | null
}

export interface PaymentListItem {
  payment: Payment
  task: ContractTask
  requester: UserSummary
  worker: UserSummary
}

/** What PayHere asks of the payer. The API passes it on and does not store it. */
export interface StartCheckoutRequest {
  phone: string
  address: string
  city: string
  /** "Sri Lanka" when left out. */
  country?: string
}

/** A form for the browser to post to PayHere, every field unchanged. */
export interface CheckoutForm {
  url: string
  fields: { name: string; value: string }[]
}

export interface Checkout {
  payment: Payment
  form: CheckoutForm
}

// ---------- Messaging ----------

export interface Message {
  id: Guid
  conversationId: Guid
  senderId: Guid
  body: string
  sentAt: IsoDateTime
}

export interface Conversation {
  id: Guid
  proposalId: Guid
  task: ContractTask
  requester: UserSummary
  worker: UserSummary
  proposalStatus: ProposalStatus
  isOpen: boolean
  lastMessage: Message | null
  unreadCount: number
}

export interface UnreadCount {
  count: number
}

// ---------- Notifications ----------

export interface Notification {
  id: Guid
  type: NotificationType
  task: ContractTask | null
  actor: UserSummary | null
  proposalId: Guid | null
  contractId: Guid | null
  reportId: Guid | null
  createdAt: IsoDateTime
  readAt: IsoDateTime | null
}

// ---------- Reviews ----------

export interface Review {
  id: Guid
  contractId: Guid
  task: ContractTask
  reviewer: UserSummary
  reviewee: UserSummary
  revieweeRole: ContractRole
  rating: number
  comment: string | null
  createdAt: IsoDateTime
  modifiedAt: IsoDateTime | null
  takenDownAt: IsoDateTime | null
  takedownReason: string | null
}

export interface ReviewFields {
  rating: number
  comment?: string | null
}

// ---------- Reports ----------

export interface Report {
  id: Guid
  targetType: ReportTargetType
  targetId: Guid
  reason: ReportReason
  details: string | null
  status: ReportStatus
  outcome: ReportOutcome | null
  createdAt: IsoDateTime
  resolvedAt: IsoDateTime | null
}

export interface SubmitReportRequest {
  targetType: ReportTargetType
  targetId: Guid
  reason: ReportReason
  details?: string | null
}

// ---------- Admin ----------

export interface AdminUserListItem {
  id: Guid
  email: string
  firstName: string
  lastName: string
  role: UserRole
  emailVerified: boolean
  createdAt: IsoDateTime
  lastLoginAt: IsoDateTime | null
  suspendedAt: IsoDateTime | null
}

export interface AdminUser extends AdminUserListItem {
  bio: string | null
  emailNotifications: boolean
  suspensionReason: string | null
  tasksPosted: number
  contracts: number
}

export interface AdminAction {
  id: Guid
  type: AdminActionType
  admin: UserSummary
  reason: string
  createdAt: IsoDateTime
  userId: Guid | null
  taskId: Guid | null
  contractId: Guid | null
  reviewId: Guid | null
  reportId: Guid | null
  paymentId: Guid | null
}

export interface AdminReport {
  id: Guid
  targetType: ReportTargetType
  targetId: Guid
  reason: ReportReason
  details: string | null
  reportedContent: string | null
  reporter: UserSummary
  reportedUser: UserSummary
  task: ContractTask | null
  conversationId: Guid | null
  status: ReportStatus
  createdAt: IsoDateTime
  outcome: ReportOutcome | null
  resolutionNote: string | null
  resolvedAt: IsoDateTime | null
  resolvedBy: UserSummary | null
}

export interface ReportResolution {
  report: AdminReport
  reportsResolved: number
}

export interface ContractHistory {
  contract: Contract
  proposal: Proposal
  conversation: Conversation | null
  messageCount: number
  reviews: Review[]
  adminActions: AdminAction[]
}
