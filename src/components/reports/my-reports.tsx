"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { FlagIcon } from "lucide-react"
import Link from "next/link"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { useUrlState } from "@/hooks/use-url-state"
import { queryKeys } from "@/lib/api/query-keys"
import { reportsApi } from "@/lib/api/reports"
import type { Report } from "@/lib/api/types"
import { formatDate } from "@/lib/format"
import {
  reportOutcomeLabel,
  reportReasonLabel,
  reportStatusLabel,
  reportStatusTone,
  reportTargetLabel,
} from "@/lib/labels"

function targetHref(report: Report): string | null {
  switch (report.targetType) {
    case "Task":
      return `/tasks/${report.targetId}`
    case "User":
      return `/users/${report.targetId}`
    case "Contract":
      return `/contracts/${report.targetId}`
    default:
      return null
  }
}

export function MyReports() {
  const url = useUrlState()
  const params = { pageNumber: url.getPage(), pageSize: 20 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.reports.mine(params),
    queryFn: () => reportsApi.mine(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        icon={FlagIcon}
        title="My reports"
        description="What you reported and disputed, and what came of it."
      />
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<FlagIcon />}
          title="No reports"
          description="If something looks wrong, use Report on the task, review, message or profile."
        />
      ) : (
        <>
          <ul className="space-y-3" aria-busy={isFetching}>
            {data.records.map((report) => {
              const href = targetHref(report)
              return (
                <li key={report.id} className="space-y-2 rounded-xl border bg-card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium">
                      {reportTargetLabel[report.targetType]} · {reportReasonLabel[report.reason]}
                    </p>
                    <StatusBadge tone={reportStatusTone[report.status]}>{reportStatusLabel[report.status]}</StatusBadge>
                  </div>
                  {report.details && (
                    <p className="text-sm break-words whitespace-pre-wrap text-muted-foreground">{report.details}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>Sent {formatDate(report.createdAt)}</span>
                    {report.resolvedAt && report.outcome && (
                      <span>
                        Reviewed {formatDate(report.resolvedAt)}:{" "}
                        <strong className="text-foreground">{reportOutcomeLabel[report.outcome]}</strong>
                      </span>
                    )}
                    {href && (
                      <Link href={href} className="hover:text-foreground hover:underline hover:underline-offset-4">
                        View what you reported
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}
