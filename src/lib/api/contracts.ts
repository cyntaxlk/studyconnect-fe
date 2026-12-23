import { api } from "@/lib/api/client"
import type {
  Checkout,
  Contract,
  ContractListItem,
  ContractRole,
  ContractStatus,
  DeliveryFileUpload,
  FileDownload,
  Guid,
  PagedResponse,
  PageQuery,
  Review,
  ReviewFields,
  StartCheckoutRequest,
} from "@/lib/api/types"

export const contractsApi = {
  mine: (query: PageQuery & { role?: ContractRole; status?: ContractStatus }) =>
    api<PagedResponse<ContractListItem>>("contracts/mine", { query: { ...query } }),
  get: (contractId: Guid) => api<Contract>(`contracts/${contractId}`),
  startFileUpload: (contractId: Guid, body: { fileName: string; contentType?: string; size: number }) =>
    api<DeliveryFileUpload>(`contracts/${contractId}/files`, { method: "POST", body }),
  removeFile: (contractId: Guid, fileId: Guid) =>
    api<void>(`contracts/${contractId}/files/${fileId}`, { method: "DELETE" }),
  downloadFile: (contractId: Guid, fileId: Guid) =>
    api<FileDownload>(`contracts/${contractId}/files/${fileId}/download`),
  deliver: (contractId: Guid, body: { message: string; fileIds: Guid[] }) =>
    api<Contract>(`contracts/${contractId}/deliveries`, { method: "POST", body }),
  approve: (contractId: Guid) => api<Contract>(`contracts/${contractId}/approve`, { method: "POST" }),
  requestChanges: (contractId: Guid, feedback: string) =>
    api<Contract>(`contracts/${contractId}/request-changes`, { method: "POST", body: { feedback } }),
  cancel: (contractId: Guid, reason: string) =>
    api<Contract>(`contracts/${contractId}/cancel`, { method: "POST", body: { reason } }),
  /** The requester starts paying: a new pending payment and the form that sends the browser to PayHere. */
  checkout: (contractId: Guid, body: StartCheckoutRequest) =>
    api<Checkout>(`contracts/${contractId}/checkout`, { method: "POST", body }),
  review: (contractId: Guid, body: ReviewFields) =>
    api<Review>(`contracts/${contractId}/reviews`, { method: "POST", body }),
}

export const reviewsApi = {
  get: (reviewId: Guid) => api<Review>(`reviews/${reviewId}`),
  update: (reviewId: Guid, body: ReviewFields) => api<Review>(`reviews/${reviewId}`, { method: "PUT", body }),
}
