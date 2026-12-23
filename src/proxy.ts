import { NextResponse, type NextRequest } from "next/server"

import { REFRESH_COOKIE } from "@/lib/session-cookies"

/**
 * Route guard. It only looks for the session cookie: it sends signed-out visitors to sign in, and signed-in ones past
 * the sign-in pages. The API checks every request itself, so a stale cookie only costs a redirect.
 */

const GUEST_ONLY = ["/login", "/register", "/forgot-password"]

const PROTECTED = [
  "/dashboard",
  "/tasks",
  "/my-tasks",
  "/proposals",
  "/contracts",
  "/messages",
  "/notifications",
  "/users",
  "/settings",
  "/reports",
  "/payments",
  "/admin",
]

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const signedIn = request.cookies.has(REFRESH_COOKIE)

  if (!signedIn && matches(pathname, PROTECTED)) {
    const url = new URL("/login", request.url)
    url.searchParams.set("next", pathname + search)
    return NextResponse.redirect(url)
  }

  if (signedIn && (pathname === "/" || matches(pathname, GUEST_ONLY))) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  // Pages only: not the API routes, Next.js internals or static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
}
