import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import type { UserSummary } from "@/lib/api/types"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

/** Initials on a soft tint picked from the user's id, so the same person always looks the same. */
const tints = [
  "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
]

function tintFor(id: string) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0
  return tints[Math.abs(hash) % tints.length]
}

export function UserAvatar({
  user,
  className,
}: {
  user: Pick<UserSummary, "id" | "firstName" | "lastName"> | null | undefined
  className?: string
}) {
  return (
    <Avatar className={cn("size-8", className)}>
      <AvatarFallback className={cn("text-xs font-medium", user ? tintFor(user.id) : undefined)}>
        {initials(user)}
      </AvatarFallback>
    </Avatar>
  )
}
