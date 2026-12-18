"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ScrollTextIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Pager } from "@/components/shared/pager"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { adminApi, type AdminActionsQuery } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import type { AdminAction } from "@/lib/api/types"
import { formatDateTime, fullName } from "@/lib/format"
import { adminActionLabel } from "@/lib/labels"

type Filter = Omit<AdminActionsQuery, "pageNumber" | "pageSize">

/**
 * The admin log, newest first. Pass `page` and `onPageChange` to keep the page in the URL; embedded logs keep it in
 * state.
 */
export function ActionLog({
  filter = {},
  page,
  onPageChange,
  pageSize = 20,
  emptyText = "No admin has acted here yet.",
}: {
  filter?: Filter
  page?: number
  onPageChange?: (page: number) => void
  pageSize?: number
  emptyText?: string
}) {
  const [localPage, setLocalPage] = useState(0)
  const pageNumber = page ?? localPage
  const params = { ...filter, pageNumber, pageSize }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.admin.actions(params),
    queryFn: () => adminApi.actions(params),
    placeholderData: keepPreviousData,
  })

  if (isPending) return <ListSkeleton rows={3} />
  if (error) return <ErrorState error={error} onRetry={refetch} />
  if (data.records.length === 0)
    return <EmptyState icon={<ScrollTextIcon />} title="Nothing logged" description={emptyText} />

  return (
    <div className="space-y-4">
      <ol className="divide-y rounded-xl border bg-card" aria-busy={isFetching}>
        {data.records.map((action) => (
          <li key={action.id}>
            <ActionRow action={action} />
          </li>
        ))}
      </ol>
      <Pager page={data} onPageChange={onPageChange ?? setLocalPage} isFetching={isFetching} />
    </div>
  )
}

function ActionRow({ action }: { action: AdminAction }) {
  const links = [
    action.userId && { href: `/admin/users/${action.userId}`, label: "Account" },
    action.taskId && { href: `/tasks/${action.taskId}`, label: "Task" },
    action.contractId && { href: `/admin/contracts/${action.contractId}`, label: "Contract" },
    action.reportId && { href: `/admin/reports/${action.reportId}`, label: "Report" },
  ].filter((link): link is { href: string; label: string } => !!link)

  return (
    <div className="space-y-1 p-4 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-medium">{adminActionLabel[action.type]}</p>
        <time dateTime={action.createdAt} className="text-xs text-muted-foreground">
          {formatDateTime(action.createdAt)}
        </time>
      </div>
      <p className="break-words whitespace-pre-wrap text-muted-foreground">{action.reason}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>By {fullName(action.admin)}</span>
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="hover:text-foreground hover:underline hover:underline-offset-4"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
