import "server-only"

import type { NextResponse } from "next/server"

import type { User } from "@/lib/api/types"
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/session-cookies"

/** The API's answer to register, login, refresh and change-password. Never sent on to the browser. */
export interface BackendAuthResponse {
  accessToken: string
  accessTokenExpiresAt: string
  refreshToken: string
  refreshTokenExpiresAt: string
  user: User
}

/** Drop the access cookie this long before the token itself expires, so a request never carries a stale one. */
const ACCESS_SKEW_SECONDS = 30

const secure = process.env.NODE_ENV === "production"

function secondsUntil(iso: string, skew = 0): number {
  return Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 1000) - skew)
}

/** Stores both tokens in httpOnly cookies: page scripts never see them. */
export function setSessionCookies(response: NextResponse, auth: BackendAuthResponse) {
  response.cookies.set(ACCESS_COOKIE, auth.accessToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: secondsUntil(auth.accessTokenExpiresAt, ACCESS_SKEW_SECONDS),
  })
  response.cookies.set(REFRESH_COOKIE, auth.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: secondsUntil(auth.refreshTokenExpiresAt),
  })
}

export function clearSessionCookies(response: NextResponse) {
  response.cookies.delete(ACCESS_COOKIE)
  response.cookies.delete(REFRESH_COOKIE)
}

export function clearAccessCookie(response: NextResponse) {
  response.cookies.delete(ACCESS_COOKIE)
}
