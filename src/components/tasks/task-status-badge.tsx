import { StatusBadge } from "@/components/shared/status-badge"
import type { TaskStatus } from "@/lib/api/types"
import { taskStatusLabel, taskStatusTone } from "@/lib/labels"

export function TaskStatusBadge({ status, takenDown }: { status: TaskStatus; takenDown?: boolean }) {
  if (takenDown) return <StatusBadge tone="danger">Taken down</StatusBadge>
  return <StatusBadge tone={taskStatusTone[status]}>{taskStatusLabel[status]}</StatusBadge>
}
