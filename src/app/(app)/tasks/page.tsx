import type { Metadata } from "next"
import { Suspense } from "react"

import { PageSkeleton } from "@/components/shared/states"
import { BrowseTasks } from "@/components/tasks/browse-tasks"

export const metadata: Metadata = { title: "Find work" }

export default function BrowseTasksPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BrowseTasks />
    </Suspense>
  )
}
