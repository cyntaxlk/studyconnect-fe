import { NextResponse, type NextRequest } from "next/server"

import { crossSiteRefusal, isCrossSite } from "@/lib/server/auth-exchange"
import { callBackend, forwardedHeaders, relay } from "@/lib/server/backend"
import { clearAccessCookie } from "@/lib/server/session"
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"

/**
 * Same-origin gateway to the API: /api/proxy/tasks/123 goes to {API}/api/tasks/123 with the access token from the
 * httpOnly cookie as a bearer token. A 401 tells the browser to refresh (src/lib/api/client.ts) and try again.
 */

/** API endpoints that answer with tokens: only the session routes may call them, so tokens never reach page scripts. */
const BLOCKED = new Set([
  "auth/login",
  "auth/google",
  "auth/register",
  "auth/refresh",
  "auth/logout",
  "auth/change-password",
])

async function forward(request: NextRequest, ctx: RouteContext<"/api/proxy/[...path]">) {
  const { path } = await ctx.params
  const apiPath = path.map(encodeURIComponent).join("/")

  if (BLOCKED.has(apiPath.toLowerCase())) {
    return NextResponse.json({ status: 404, title: "Not Found" }, { status: 404 })
  }

  const isRead = request.method === "GET" || request.method === "HEAD"
  if (!isRead && isCrossSite(request)) return crossSiteRefusal()

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value
  const hasRefreshToken = request.cookies.has(REFRESH_COOKIE)

  // The access token has run out but the session has not: ask the browser to refresh before calling the API at all.
  if (!accessToken && hasRefreshToken) {
    return NextResponse.json(
      { status: 401, title: "Unauthorized", detail: "Your session needs refreshing." },
      { status: 401 },
    )
  }

  const headers = forwardedHeaders(request)
  if (accessToken) headers.set("authorization", `Bearer ${accessToken}`)
  const contentType = request.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)
  headers.set("accept", "application/json")

  const response = await callBackend(`/api/${apiPath}${request.nextUrl.search}`, {
    method: request.method,
    headers,
    body: isRead ? undefined : await request.arrayBuffer(),
  })

  const result = await relay(response)
  // The API refused the token (expired early, or the signing key changed): drop it so the next refresh really refreshes.
  if (response.status === 401 && accessToken) clearAccessCookie(result)
  return result
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE }
