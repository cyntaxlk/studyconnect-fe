import { NextResponse, type NextRequest } from "next/server"

import { crossSiteRefusal, isCrossSite } from "@/lib/server/auth-exchange"
import { callBackend, forwardedHeaders } from "@/lib/server/backend"
import { clearSessionCookies, type BackendAuthResponse } from "@/lib/server/session"
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"

/** Signs out: the API revokes the refresh token, and both cookies are cleared whatever it answers. */
export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return crossSiteRefusal()

  let accessToken = request.cookies.get(ACCESS_COOKIE)?.value
  let refreshToken = request.cookies.get(REFRESH_COOKIE)?.value

  const headers = forwardedHeaders(request)
  headers.set("content-type", "application/json")

  // The API's sign-out needs a signed-in caller. With only a refresh token left, trade it first, then revoke the new one.
  if (!accessToken && refreshToken) {
    const refreshed = await callBackend("/api/auth/refresh", {
      method: "POST",
      headers,
      body: JSON.stringify({ refreshToken }),
    })
    if (refreshed.ok) {
      const auth = (await refreshed.json()) as BackendAuthResponse
      accessToken = auth.accessToken
      refreshToken = auth.refreshToken
    } else {
      refreshToken = undefined
    }
  }

  if (accessToken && refreshToken) {
    headers.set("authorization", `Bearer ${accessToken}`)
    await callBackend("/api/auth/logout", { method: "POST", headers, body: JSON.stringify({ refreshToken }) })
  }

  const result = new NextResponse(null, { status: 204 })
  clearSessionCookies(result)
  return result
}
