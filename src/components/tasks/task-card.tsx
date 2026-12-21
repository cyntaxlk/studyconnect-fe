import { CalendarClockIcon, TagIcon } from "lucide-react"
import Link from "next/link"

import { UserAvatar } from "@/components/shared/user-avatar"
import { TaskStatusBadge } from "@/components/tasks/task-status-badge"
import type { TaskListItem } from "@/lib/api/types"
import { formatDue, formatMoney, formatRelative, fullName, isOverdue } from "@/lib/format"
import { cn } from "@/lib/utils"

/** A task in a list. The whole card links to the task; `showStatus` for the owner's own lists. */
export function TaskCard({ task, showStatus }: { task: TaskListItem; showStatus?: boolean }) {
  const overdue = isOverdue(task.deadline) && (task.status === "Open" || task.status === "Draft")
  return (
    <Link
      href={`/tasks/${task.id}`}
      className="group block rounded-xl border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 motion-safe:hover:-translate-y-0.5 sm:p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h3 className="font-medium text-pretty transition-colors group-hover:text-primary">{task.title}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <TagIcon className="size-3" /> {task.category.name}
            </span>
            <span className={cn("inline-flex items-center gap-1", overdue && "text-destructive")}>
              <CalendarClockIcon className="size-3" /> {formatDue(task.deadline)}
            </span>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-semibold tabular-nums">{formatMoney(task.budget, task.currency)}</div>
          <div className="text-xs text-muted-foreground">Fixed price</div>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{task.descriptionPreview}</p>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
          <UserAvatar user={task.requester} className="size-5" />
          <span className="truncate">
            {fullName(task.requester)} · {formatRelative(task.publishedAt ?? task.createdAt)}
          </span>
        </span>
        {showStatus && <TaskStatusBadge status={task.status} takenDown={!!task.takenDownAt} />}
      </div>
    </Link>
  )
}
