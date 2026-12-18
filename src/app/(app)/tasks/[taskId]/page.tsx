import type { Metadata } from "next"
import { Suspense, use } from "react"

import { PageSkeleton } from "@/components/shared/states"
import { TaskDetail } from "@/components/tasks/task-detail"

export const metadata: Metadata = { title: "Task" }

function TaskDetailRoute({ params }: { params: PageProps<"/tasks/[taskId]">["params"] }) {
  const { taskId } = use(params)
  return <TaskDetail taskId={taskId} />
}

export default function TaskPage({ params }: PageProps<"/tasks/[taskId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TaskDetailRoute params={params} />
    </Suspense>
  )
}
