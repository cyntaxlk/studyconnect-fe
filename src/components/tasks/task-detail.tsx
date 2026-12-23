"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeftIcon,
  CalendarClockIcon,
  CalendarIcon,
  PaperclipIcon,
  ShieldAlertIcon,
  TagIcon,
  WalletIcon,
} from "lucide-react"
import Link from "next/link"

import { TaskProposals } from "@/components/proposals/task-proposals"
import { FileDownloadList } from "@/components/shared/files"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { TaskModerationButton } from "@/components/admin/admin-buttons"
import { ReportButton } from "@/components/reports/report-button"
import { UserLink } from "@/components/shared/user-link"
import { TaskOwnerActions } from "@/components/tasks/task-owner-actions"
import { TaskStatusBadge } from "@/components/tasks/task-status-badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import type { Task, User } from "@/lib/api/types"
import { formatDate, formatDateTime, formatDue, formatMoney, isOverdue } from "@/lib/format"
import { cn } from "@/lib/utils"

export function TaskDetail({ taskId }: { taskId: string }) {
  const {
    data: task,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.tasks.detail(taskId),
    queryFn: () => tasksApi.get(taskId),
  })
  const { data: user } = useCurrentUser()

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const isOwner = user?.id === task.requester.id

  return (
    <div className="space-y-6">
      <Link
        href={isOwner ? "/my-tasks" : "/tasks"}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> {isOwner ? "My tasks" : "Find work"}
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <TaskStatusBadge status={task.status} takenDown={!!task.takenDownAt} />
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <TagIcon className="size-3" /> {task.category.name}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-pretty">{task.title}</h1>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {isOwner && <TaskOwnerActions task={task} />}
          {user && !isOwner && user.role !== "Admin" && <ReportButton targetType="Task" targetId={task.id} />}
          {user?.role === "Admin" && <TaskModerationButton taskId={task.id} takenDown={!!task.takenDownAt} />}
        </div>
      </div>

      {task.takenDownAt && (
        <Alert variant="destructive">
          <ShieldAlertIcon />
          <AlertTitle>Taken down by a moderator on {formatDate(task.takenDownAt)}</AlertTitle>
          {task.takedownReason && <AlertDescription>{task.takedownReason}</AlertDescription>}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{task.description}</p>
            </CardContent>
          </Card>
          <TaskFiles task={task} />
          <TaskProposals task={task} isOwner={isOwner} />
        </div>
        <TaskSidebar task={task} user={user} />
      </div>
    </div>
  )
}

/** The requester's documents, for everyone who can see the task, and still there once work has started. */
function TaskFiles({ task }: { task: Task }) {
  const queryClient = useQueryClient()
  if (task.files.length === 0) return null
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <PaperclipIcon className="size-4 text-muted-foreground" /> Files
        </CardTitle>
      </CardHeader>
      <CardContent>
        <FileDownloadList
          files={task.files}
          download={(fileId) => tasksApi.downloadFile(task.id, fileId)}
          expiredHint="Task files are kept for 180 days after the task closes."
          onStale={() => queryClient.invalidateQueries({ queryKey: queryKeys.tasks.detail(task.id) })}
        />
      </CardContent>
    </Card>
  )
}

function TaskSidebar({ task, user }: { task: Task; user: User | undefined }) {
  const overdue = isOverdue(task.deadline) && (task.status === "Open" || task.status === "Draft")
  return (
    <Card className="h-fit">
      <CardContent className="space-y-4 text-sm">
        <Detail icon={WalletIcon} label="Budget">
          <span className="text-base font-semibold tabular-nums">{formatMoney(task.budget, task.currency)}</span>
        </Detail>
        <Detail icon={CalendarClockIcon} label="Deadline">
          <span>{formatDateTime(task.deadline)}</span>
          <span className={cn("block text-xs text-muted-foreground", overdue && "text-destructive")}>
            {formatDue(task.deadline)}
          </span>
        </Detail>
        <Detail icon={CalendarIcon} label={task.publishedAt ? "Published" : "Created"}>
          {formatDate(task.publishedAt ?? task.createdAt)}
        </Detail>
        <div className="space-y-1.5 border-t pt-4">
          <p className="text-xs text-muted-foreground">Posted by</p>
          <UserLink
            user={task.requester}
            suffix={
              user?.id === task.requester.id ? <span className="text-xs text-muted-foreground">(you)</span> : undefined
            }
          />
        </div>
        {task.assignedWorker && (
          <div className="space-y-1.5 border-t pt-4">
            <p className="text-xs text-muted-foreground">Being done by</p>
            <UserLink user={task.assignedWorker} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function Detail({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div>{children}</div>
      </div>
    </div>
  )
}
