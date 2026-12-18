import type { NextRequest } from "next/server"

import { exchangeForSession } from "@/lib/server/auth-exchange"
import { ACCESS_COOKIE } from "@/lib/session-cookies"

/** Changes the password. The API ends every other session and answers with a new one for this browser. */
export function POST(request: NextRequest) {
  return exchangeForSession(request, "/api/auth/change-password", request.cookies.get(ACCESS_COOKIE)?.value)
}
