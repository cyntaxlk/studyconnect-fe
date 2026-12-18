import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/shared/states"
import { MyTasks } from "@/components/tasks/my-tasks"

export const metadata: Metadata = { title: "My tasks" }

export default function MyTasksPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyTasks />
    </Suspense>
  )
}
