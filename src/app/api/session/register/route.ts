import type { NextRequest } from "next/server"

import { exchangeForSession } from "@/lib/server/auth-exchange"

/** Creates an account and signs it in; the API also mails a link to verify the address. */
export function POST(request: NextRequest) {
  return exchangeForSession(request, "/api/auth/register")
}
