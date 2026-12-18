import "server-only"

import { NextResponse, type NextRequest } from "next/server"

import { callBackend, forwardedHeaders, relay } from "@/lib/server/backend"
import { setSessionCookies, type BackendAuthResponse } from "@/lib/server/session"

/**
 * Refuses a state-changing request that another site started. SameSite=Lax cookies already keep them out; this is a
 * second check that does not depend on the browser.
 */
export function isCrossSite(request: NextRequest): boolean {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).host !== request.nextUrl.host
  } catch {
    return true
  }
}

export function crossSiteRefusal() {
  return NextResponse.json(
    { status: 403, title: "Forbidden", detail: "This request came from another site." },
    { status: 403 },
  )
}

/**
 * Sends the browser's JSON body to an API endpoint that answers with tokens, keeps the tokens in httpOnly cookies, and
 * answers the browser with the user alone. Errors are passed on as the API wrote them.
 */
export async function exchangeForSession(
  request: NextRequest,
  apiPath: string,
  accessToken?: string,
): Promise<NextResponse> {
  if (isCrossSite(request)) return crossSiteRefusal()

  const headers = forwardedHeaders(request)
  headers.set("content-type", "application/json")
  if (accessToken) headers.set("authorization", `Bearer ${accessToken}`)

  const response = await callBackend(apiPath, { method: "POST", headers, body: await request.text() })
  if (!response.ok) return relay(response)

  const auth = (await response.json()) as BackendAuthResponse
  const result = NextResponse.json({ user: auth.user })
  setSessionCookies(result, auth)
  return result
}
