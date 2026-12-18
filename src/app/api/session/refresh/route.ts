import { NextResponse, type NextRequest } from "next/server"

import { crossSiteRefusal, isCrossSite } from "@/lib/server/auth-exchange"
import { callBackend, forwardedHeaders, relay } from "@/lib/server/backend"
import { clearSessionCookies, setSessionCookies, type BackendAuthResponse } from "@/lib/server/session"
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"

/**
 * Trades the refresh token for new tokens. The API rotates refresh tokens and treats a reused one as theft, ending the
 * session, so the browser calls this one request at a time (see src/lib/api/client.ts). When the access cookie is
 * still there, another tab has just refreshed and there is nothing to do.
 */
export async function POST(request: NextRequest) {
  if (isCrossSite(request)) return crossSiteRefusal()

  if (request.cookies.has(ACCESS_COOKIE)) {
    return new NextResponse(null, { status: 204 })
  }

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  if (!refreshToken) {
    return NextResponse.json({ status: 401, title: "Unauthorized", detail: "You are signed out." }, { status: 401 })
  }

  const headers = forwardedHeaders(request)
  headers.set("content-type", "application/json")
  const response = await callBackend("/api/auth/refresh", {
    method: "POST",
    headers,
    body: JSON.stringify({ refreshToken }),
  })

  if (response.ok) {
    const auth = (await response.json()) as BackendAuthResponse
    const result = new NextResponse(null, { status: 204 })
    setSessionCookies(result, auth)
    return result
  }

  const result = await relay(response)
  // 401 (expired, revoked or reused) and 403 (suspended) end the session; anything else may pass, so keep it.
  if (response.status === 401 || response.status === 403) clearSessionCookies(result)
  return result
}
