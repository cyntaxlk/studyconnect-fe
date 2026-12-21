"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SearchIcon, SearchXIcon, XIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { TaskCard } from "@/components/tasks/task-card"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCategories } from "@/hooks/use-categories"
import { useUrlState } from "@/hooks/use-url-state"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import { TASK_SORTS, type TaskSort } from "@/lib/api/types"
import { taskSortLabel } from "@/lib/labels"

const PAGE_SIZE = 20
const ALL = "all"

export function BrowseTasks() {
  const url = useUrlState()
  const search = url.get("q") ?? ""
  const categoryId = url.get("category")
  const sortParam = url.get("sort")
  const sort: TaskSort = TASK_SORTS.includes(sortParam as TaskSort) ? (sortParam as TaskSort) : "Newest"
  const pageNumber = url.getPage()

  const [searchText, setSearchText] = useState(search)
  const { data: categories } = useCategories()

  // Search as the user types, once they pause.
  useEffect(() => {
    if (searchText.trim() === search) return
    const timer = setTimeout(() => url.set({ q: searchText.trim() }), 350)
    return () => clearTimeout(timer)
  }, [searchText, search, url])

  const params = { search: search || undefined, categoryId, sort, pageNumber, pageSize: PAGE_SIZE }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.tasks.browse(params),
    queryFn: () => tasksApi.browse(params),
    placeholderData: keepPreviousData,
  })

  const filtered = !!search || !!categoryId

  return (
    <div className="space-y-6">
      <PageHeader icon={SearchIcon} title="Find work" description="Open tasks you can send a proposal on." />

      <div className="flex flex-col gap-2 sm:flex-row">
        <InputGroup className="sm:flex-1">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search titles and descriptions"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            aria-label="Search tasks"
          />
          {searchText && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setSearchText("")}>
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <Select
            value={categoryId ?? ALL}
            onValueChange={(value) => url.set({ category: value === ALL ? null : value })}
          >
            <SelectTrigger className="w-full sm:w-44" aria-label="Category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All categories</SelectItem>
              {categories?.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={(value) => url.set({ sort: value === "Newest" ? null : value })}>
            <SelectTrigger className="w-full sm:w-44" aria-label="Sort by">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TASK_SORTS.map((option) => (
                <SelectItem key={option} value={option}>
                  {taskSortLabel[option]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isPending ? (
        <ListSkeleton rows={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<SearchXIcon />}
          title={filtered ? "No tasks match" : "No open tasks right now"}
          description={
            filtered ? "Try other words or another category." : "Check back soon, new tasks are posted all the time."
          }
          action={
            filtered && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchText("")
                  url.set({ q: null, category: null })
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {data.totalRecords} open {data.totalRecords === 1 ? "task" : "tasks"}
          </p>
          <div className="grid gap-3 xl:grid-cols-2" aria-busy={isFetching}>
            {data.records.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}
