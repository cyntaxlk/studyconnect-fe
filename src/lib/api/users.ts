import { api } from "@/lib/api/client"
import type { Category, ContractRole, Guid, PagedResponse, PageQuery, Review, User, UserProfile } from "@/lib/api/types"

export const usersApi = {
  me: () => api<User>("users/me"),
  updateMe: (body: { firstName: string; lastName: string; bio?: string | null; emailNotifications?: boolean }) =>
    api<User>("users/me", { method: "PUT", body }),
  profile: (userId: Guid) => api<UserProfile>(`users/${userId}`),
  reviews: (userId: Guid, query: PageQuery & { role?: ContractRole }) =>
    api<PagedResponse<Review>>(`users/${userId}/reviews`, { query: { ...query } }),
}

export const categoriesApi = {
  list: () => api<Category[]>("categories"),
}
