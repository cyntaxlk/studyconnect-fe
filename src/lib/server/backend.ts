import "server-only"

import { NextResponse } from "next/server"

/**
 * The .NET API's address, read on the server only so it never ships to the browser. Development falls back to the
 * API's local port; a production server without it answers 503 and says why in its log.
 */
const API_URL = (
  process.env.STUDYCONNECT_API_URL ?? (process.env.NODE_ENV === "production" ? "" : "http://localhost:5080")
).replace(/\/+$/, "")

/** Headers worth passing on from the browser: who is asking and from where, for rate limits and logs. */
export function forwardedHeaders(request: Request): Headers {
  const headers = new Headers()
  const forwardedFor = request.headers.get("x-forwarded-for")
  if (forwardedFor) headers.set("x-forwarded-for", forwardedFor)
  const userAgent = request.headers.get("user-agent")
  if (userAgent) headers.set("user-agent", userAgent)
  const language = request.headers.get("accept-language")
  if (language) headers.set("accept-language", language)
  return headers
}

function unavailable(): Response {
  return Response.json(
    {
      status: 503,
      title: "Service unavailable",
      detail: "The StudyConnect API could not be reached. Try again shortly.",
    },
    { status: 503, headers: { "content-type": "application/problem+json" } },
  )
}

/** Calls the API, turning a network failure into a 503 problem the client understands. */
export async function callBackend(path: string, init: RequestInit): Promise<Response> {
  if (!API_URL) {
    console.error("STUDYCONNECT_API_URL is not set: set it to the API's address in the server's environment.")
    return unavailable()
  }
  try {
    return await fetch(`${API_URL}${path}`, { ...init, cache: "no-store", redirect: "manual" })
  } catch (error) {
    console.error(`The API at ${API_URL} could not be reached`, error)
    return unavailable()
  }
}

/** Passes an API answer on unchanged: status, content type and body. */
export async function relay(response: Response): Promise<NextResponse> {
  const headers = new Headers()
  const contentType = response.headers.get("content-type")
  if (contentType) headers.set("content-type", contentType)
  const body = response.status === 204 || response.status === 304 ? null : await response.arrayBuffer()
  return new NextResponse(body, { status: response.status, headers })
}
