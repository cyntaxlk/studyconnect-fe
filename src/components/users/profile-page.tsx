"use client"

import { ShieldIcon } from "lucide-react"
import Link from "next/link"

import { ReviewModerationButton } from "@/components/admin/admin-buttons"
import { ReportButton } from "@/components/reports/report-button"
import { Button } from "@/components/ui/button"
import { UserProfile } from "@/components/users/user-profile"
import { useCurrentUser } from "@/hooks/use-current-user"

/** The profile page: the profile itself, plus what other areas add to it. */
export function ProfilePage({ userId }: { userId: string }) {
  const { data: user } = useCurrentUser()
  const admin = user?.role === "Admin"
  return (
    <UserProfile
      userId={userId}
      headerActions={(profile, isSelf) =>
        admin ? (
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/users/${profile.id}`}>
              <ShieldIcon /> Account details
            </Link>
          </Button>
        ) : (
          user && !isSelf && <ReportButton targetType="User" targetId={profile.id} />
        )
      }
      reviewActions={(review) =>
        admin ? (
          <ReviewModerationButton reviewId={review.id} takenDown={!!review.takenDownAt} />
        ) : (
          user && review.reviewer.id !== user.id && <ReportButton targetType="Review" targetId={review.id} />
        )
      }
    />
  )
}
