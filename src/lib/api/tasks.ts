import { api } from "@/lib/api/client"
import type {
  CreateTaskRequest,
  Guid,
  PagedResponse,
  PageQuery,
  Proposal,
  ProposalFields,
  ProposalStatus,
  Task,
  TaskFields,
  TaskListItem,
  TaskSort,
  TaskStatus,
} from "@/lib/api/types"

export interface BrowseTasksQuery extends PageQuery {
  search?: string
  categoryId?: Guid
  sort?: TaskSort
}

export const tasksApi = {
  browse: (query: BrowseTasksQuery) => api<PagedResponse<TaskListItem>>("tasks", { query: { ...query } }),
  mine: (query: PageQuery & { status?: TaskStatus }) =>
    api<PagedResponse<TaskListItem>>("tasks/mine", { query: { ...query } }),
  get: (taskId: Guid) => api<Task>(`tasks/${taskId}`),
  create: (body: CreateTaskRequest) => api<Task>("tasks", { method: "POST", body }),
  update: (taskId: Guid, body: TaskFields) => api<Task>(`tasks/${taskId}`, { method: "PUT", body }),
  publish: (taskId: Guid) => api<Task>(`tasks/${taskId}/publish`, { method: "POST" }),
  cancel: (taskId: Guid) => api<Task>(`tasks/${taskId}/cancel`, { method: "POST" }),
  remove: (taskId: Guid) => api<void>(`tasks/${taskId}`, { method: "DELETE" }),
  proposals: (taskId: Guid, query: PageQuery & { status?: ProposalStatus }) =>
    api<PagedResponse<Proposal>>(`tasks/${taskId}/proposals`, { query: { ...query } }),
  propose: (taskId: Guid, body: ProposalFields) => api<Proposal>(`tasks/${taskId}/proposals`, { method: "POST", body }),
}
