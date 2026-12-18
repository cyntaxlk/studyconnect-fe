import { api } from "@/lib/api/client"
import type { Guid, PagedResponse, PageQuery, Report, SubmitReportRequest } from "@/lib/api/types"

export const reportsApi = {
  submit: (body: SubmitReportRequest) => api<Report>("reports", { method: "POST", body }),
  mine: (query: PageQuery) => api<PagedResponse<Report>>("reports/mine", { query: { ...query } }),
  get: (reportId: Guid) => api<Report>(`reports/${reportId}`),
}
