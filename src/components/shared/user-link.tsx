import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import type { UserSummary } from "@/lib/api/types"
import { fullName } from "@/lib/format"
import { cn } from "@/lib/utils"

/** A person's avatar and name, linking to their public profile. */
export function UserLink({
  user,
  className,
  showAvatar = true,
  suffix,
}: {
  user: UserSummary
  className?: string
  showAvatar?: boolean
  suffix?: React.ReactNode
}) {
  return (
    <Link
      href={`/users/${user.id}`}
      className={cn("group inline-flex min-w-0 items-center gap-2 text-sm font-medium", className)}
    >
      {showAvatar && <UserAvatar user={user} className="size-6" />}
      <span className="truncate group-hover:underline group-hover:underline-offset-4">{fullName(user)}</span>
      {suffix}
    </Link>
  )
}
