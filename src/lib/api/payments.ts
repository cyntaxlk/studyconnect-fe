import { api } from "@/lib/api/client"
import type { ContractRole, PagedResponse, PageQuery, PaymentListItem } from "@/lib/api/types"

export const paymentsApi = {
  /** My payments, newest first: what I paid as requester, what I earn as worker, or both. Only those PayHere confirmed. */
  mine: (query: PageQuery & { role?: ContractRole }) =>
    api<PagedResponse<PaymentListItem>>("payments/mine", { query: { ...query } }),
}
