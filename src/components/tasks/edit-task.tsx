"use client"

import { PenLineIcon } from "lucide-react"
import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/states"
import { TaskForm } from "@/components/tasks/task-form"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import { taskStatusLabel } from "@/lib/labels"

export function EditTask({ taskId }: { taskId: string }) {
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

  if (isPending || !user) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />
  if (task.requester.id !== user.id) return <EmptyState title="Only the person who posted this task can edit it." />
  if (task.status !== "Draft" && task.status !== "Open") {
    return (
      <EmptyState
        title="This task can no longer be edited"
        description={`It is ${taskStatusLabel[task.status].toLowerCase()}.`}
      />
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        icon={PenLineIcon}
        title="Edit task"
        description={task.status === "Open" ? "People who already sent proposals will see the changes." : undefined}
      />
      <TaskForm task={task} />
    </div>
  )
}
