"use client"

import { UserProfile } from "@/components/users/user-profile"

/** The profile page: the profile itself, plus what other areas add to it. */
export function ProfilePage({ userId }: { userId: string }) {
  return <UserProfile userId={userId} />
}
