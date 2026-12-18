import { api } from "@/lib/api/client"
import type {
  Contract,
  Conversation,
  Guid,
  PagedResponse,
  PageQuery,
  Proposal,
  ProposalFields,
  ProposalStatus,
} from "@/lib/api/types"

export const proposalsApi = {
  mine: (query: PageQuery & { status?: ProposalStatus }) =>
    api<PagedResponse<Proposal>>("proposals/mine", { query: { ...query } }),
  get: (proposalId: Guid) => api<Proposal>(`proposals/${proposalId}`),
  update: (proposalId: Guid, body: ProposalFields) => api<Proposal>(`proposals/${proposalId}`, { method: "PUT", body }),
  withdraw: (proposalId: Guid) => api<Proposal>(`proposals/${proposalId}/withdraw`, { method: "POST" }),
  decline: (proposalId: Guid) => api<Proposal>(`proposals/${proposalId}/decline`, { method: "POST" }),
  accept: (proposalId: Guid) => api<Contract>(`proposals/${proposalId}/accept`, { method: "POST" }),
  conversation: (proposalId: Guid) => api<Conversation>(`proposals/${proposalId}/conversation`),
}
