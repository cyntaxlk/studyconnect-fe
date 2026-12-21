import { PenLineIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { PageHeader } from "@/components/shared/page-header"
import { PageSkeleton } from "@/components/shared/states"
import { TaskForm } from "@/components/tasks/task-form"

export const metadata: Metadata = { title: "Post a task" }

export default function NewTaskPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        icon={PenLineIcon}
        title="Post a task"
        description="The clearer the task, the better the proposals you'll get."
      />
      <Suspense fallback={<PageSkeleton />}>
        <TaskForm />
      </Suspense>
    </div>
  )
}
