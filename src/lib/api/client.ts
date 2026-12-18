import type { ProblemDetails } from "@/lib/api/types"

/** An answer from the API that was not a success, with the problem details it carried. */
export class ApiError extends Error {
  readonly status: number
  readonly problem: ProblemDetails

  constructor(status: number, problem: ProblemDetails) {
    super(problem.detail || problem.title || `Request failed (${status})`)
    this.name = "ApiError"
    this.status = status
    this.problem = problem
  }

  /** Validation messages by camelCase field path, when the API answered 400 with them. */
  get fieldErrors(): Record<string, string[]> {
    return this.problem.errors ?? {}
  }

  get isSuspended(): boolean {
    return this.status === 403 && (this.problem.detail ?? "").startsWith("This account is suspended")
  }
}

type QueryValue = string | number | boolean | null | undefined
export type Query = Record<string, QueryValue>

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE"
  query?: Query
  body?: unknown
  signal?: AbortSignal
}

export type SignedOutReason = "expired" | "suspended"

let signedOutHandler: ((reason: SignedOutReason, message?: string) => void) | null = null

/** Registered once by the app's providers: what to do when the session ends under a request. */
export function onSignedOut(handler: typeof signedOutHandler) {
  signedOutHandler = handler
}

function buildQuery(query?: Query): string {
  if (!query) return ""
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue
    params.set(key, String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ""
}

async function readProblem(response: Response): Promise<ProblemDetails> {
  const text = await response.text().catch(() => "")
  if (text) {
    try {
      return JSON.parse(text) as ProblemDetails
    } catch {
      // Not JSON: fall through to a generic problem.
    }
  }
  return { status: response.status, title: response.statusText || "Request failed" }
}

// ---------- Refresh, one at a time ----------

let refreshing: Promise<boolean> | null = null

async function callRefresh(): Promise<boolean> {
  const response = await fetch("/api/session/refresh", { method: "POST", credentials: "same-origin" })
  if (response.ok) return true
  const problem = await readProblem(response)
  const error = new ApiError(response.status, problem)
  if (error.isSuspended) {
    signedOutHandler?.("suspended", problem.detail)
  } else if (response.status === 401) {
    signedOutHandler?.("expired")
  }
  return false
}

/**
 * Refreshes the session. The API rotates refresh tokens and ends the session when one is used twice, so refreshes
 * never overlap: one promise is shared within a tab, and a Web Lock serialises tabs. A tab that waited finds the
 * access cookie already renewed, and the refresh route answers without calling the API.
 */
export function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    const run = (): Promise<boolean> => callRefresh().catch(() => false)
    const locked: Promise<boolean> =
      typeof navigator !== "undefined" && "locks" in navigator
        ? navigator.locks.request("studyconnect-session-refresh", run).then((ok) => (ok as unknown) === true)
        : run()
    refreshing = locked.finally(() => {
      refreshing = null
    })
  }
  return refreshing as Promise<boolean>
}

// ---------- Requests ----------

async function send(path: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined
  return fetch(`/api/proxy/${path.replace(/^\/+/, "")}${buildQuery(options.query)}`, {
    method: options.method ?? "GET",
    headers: hasBody ? { "content-type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    credentials: "same-origin",
    signal: options.signal,
  })
}

/** Calls the API through the same-origin proxy, refreshing the session once on a 401. */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response = await send(path, options)

  if (response.status === 401 && (await refreshSession())) {
    response = await send(path, options)
  }

  if (!response.ok) {
    const error = new ApiError(response.status, await readProblem(response))
    if (error.isSuspended) signedOutHandler?.("suspended", error.problem.detail)
    else if (response.status === 401) signedOutHandler?.("expired")
    throw error
  }

  if (response.status === 204) return undefined as T
  const text = await response.text()
  return (text ? JSON.parse(text) : undefined) as T
}

/** Calls one of the web app's own session routes (sign in, sign up, change password). */
export async function sessionRequest<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api/session/${path}`, {
    method: "POST",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "same-origin",
  })
  if (!response.ok) throw new ApiError(response.status, await readProblem(response))
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** A message fit to show for any error a request threw. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) {
    if (error.status >= 500) return "The server ran into a problem. Please try again."
    const fieldMessages = Object.values(error.fieldErrors).flat()
    if (error.status === 400 && fieldMessages.length > 0) return fieldMessages[0]
    return error.problem.detail || error.problem.title || fallback
  }
  if (error instanceof Error && error.name === "TypeError") return "You appear to be offline. Check your connection."
  return fallback
}
