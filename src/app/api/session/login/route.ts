import type { NextRequest } from "next/server"

import { exchangeForSession } from "@/lib/server/auth-exchange"

/** Signs in: the API checks the password, and the tokens it answers with go into httpOnly cookies. */
export function POST(request: NextRequest) {
  return exchangeForSession(request, "/api/auth/login")
}
