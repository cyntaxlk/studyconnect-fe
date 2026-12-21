"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ClipboardListIcon, PlusIcon } from "lucide-react"
import Link from "next/link"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { TaskCard } from "@/components/tasks/task-card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlState } from "@/hooks/use-url-state"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import { TASK_STATUSES, type TaskStatus } from "@/lib/api/types"
import { taskStatusLabel } from "@/lib/labels"

const PAGE_SIZE = 20

export function MyTasks() {
  const url = useUrlState()
  const statusParam = url.get("status")
  const status = TASK_STATUSES.includes(statusParam as TaskStatus) ? (statusParam as TaskStatus) : undefined
  const pageNumber = url.getPage()

  const params = { status, pageNumber, pageSize: PAGE_SIZE }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.tasks.mine(params),
    queryFn: () => tasksApi.mine(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ClipboardListIcon}
        title="My tasks"
        description="Tasks you posted, drafts included."
        actions={
          <Button asChild>
            <Link href="/tasks/new">
              <PlusIcon /> Post a task
            </Link>
          </Button>
        }
      />

      <div className="-mx-4 overflow-x-auto px-4">
        <Tabs value={status ?? "all"} onValueChange={(value) => url.set({ status: value === "all" ? null : value })}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {TASK_STATUSES.map((s) => (
              <TabsTrigger key={s} value={s}>
                {taskStatusLabel[s]}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<ClipboardListIcon />}
          title={status ? `No ${taskStatusLabel[status].toLowerCase()} tasks` : "You haven't posted a task yet"}
          description="Describe what you need, set a budget and a deadline, and people will send you proposals."
          action={
            <Button asChild size="sm">
              <Link href="/tasks/new">Post a task</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-3 xl:grid-cols-2" aria-busy={isFetching}>
            {data.records.map((task) => (
              <TaskCard key={task.id} task={task} showStatus />
            ))}
          </div>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}
