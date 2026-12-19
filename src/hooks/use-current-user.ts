"use client"

import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "@/lib/api/query-keys"
import { usersApi } from "@/lib/api/users"

/** The signed-in user. Loaded once and shared; sign-in and profile edits update it in place. */
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: usersApi.me,
    staleTime: 5 * 60 * 1000,
  })
}
