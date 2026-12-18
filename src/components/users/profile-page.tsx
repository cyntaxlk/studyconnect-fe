"use client"

import { ReportButton } from "@/components/reports/report-button"
import { UserProfile } from "@/components/users/user-profile"
import { useCurrentUser } from "@/hooks/use-current-user"

/** The profile page: the profile itself, plus what other areas add to it. */
export function ProfilePage({ userId }: { userId: string }) {
  const { data: user } = useCurrentUser()
  return (
    <UserProfile
      userId={userId}
      headerActions={(profile, isSelf) => user && !isSelf && <ReportButton targetType="User" targetId={profile.id} />}
      reviewActions={(review) =>
        user && review.reviewer.id !== user.id && <ReportButton targetType="Review" targetId={review.id} />
      }
    />
  )
}
