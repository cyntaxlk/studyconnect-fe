import type { NextRequest } from "next/server"

import { exchangeForSession } from "@/lib/server/auth-exchange"

/**
 * Signs in with Google: the body is `{ idToken }`, the credential Google's button gave the page. The API checks it and
 * answers with its own tokens, which go into httpOnly cookies as on a password sign-in.
 */
export function POST(request: NextRequest) {
  return exchangeForSession(request, "/api/auth/google")
}
