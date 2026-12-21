import { api, sessionRequest } from "@/lib/api/client"
import type { SessionResponse } from "@/lib/api/types"

export const authApi = {
  login: (body: { email: string; password: string }) => sessionRequest<SessionResponse>("login", body),
  google: (idToken: string) => sessionRequest<SessionResponse>("google", { idToken }),
  register: (body: { email: string; password: string; firstName: string; lastName: string }) =>
    sessionRequest<SessionResponse>("register", body),
  logout: () => sessionRequest<void>("logout"),
  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    sessionRequest<SessionResponse>("change-password", body),
  forgotPassword: (email: string) => api<void>("auth/forgot-password", { method: "POST", body: { email } }),
  resetPassword: (body: { token: string; newPassword: string }) =>
    api<void>("auth/reset-password", { method: "POST", body }),
  verifyEmail: (token: string) => api<void>("auth/verify-email", { method: "POST", body: { token } }),
  resendVerification: () => api<void>("auth/resend-verification", { method: "POST" }),
}
