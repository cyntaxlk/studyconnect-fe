import type { Metadata } from "next"
import { Suspense, use } from "react"

import { PageSkeleton } from "@/components/shared/states"
import { EditTask } from "@/components/tasks/edit-task"

export const metadata: Metadata = { title: "Edit task" }

function EditTaskRoute({ params }: { params: PageProps<"/tasks/[taskId]/edit">["params"] }) {
  const { taskId } = use(params)
  return <EditTask taskId={taskId} />
}

export default function EditTaskPage({ params }: PageProps<"/tasks/[taskId]/edit">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditTaskRoute params={params} />
    </Suspense>
  )
}
