"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { FlagIcon } from "lucide-react"
import Link from "next/link"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlState } from "@/hooks/use-url-state"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import { REPORT_TARGET_TYPES, type AdminReport, type ReportTargetType } from "@/lib/api/types"
import { formatRelative, fullName } from "@/lib/format"
import {
  reportOutcomeLabel,
  reportReasonLabel,
  reportStatusLabel,
  reportStatusTone,
  reportTargetLabel,
} from "@/lib/labels"

type StatusFilter = "Open" | "Resolved" | "all"

/** The report queue. Open reports come oldest first, so what has waited longest is on top. */
export function ReportQueue() {
  const url = useUrlState()
  const statusParam = url.get("status")
  const status: StatusFilter = statusParam === "Resolved" || statusParam === "all" ? statusParam : "Open"
  const targetParam = url.get("target")
  const targetType = REPORT_TARGET_TYPES.includes(targetParam as ReportTargetType)
    ? (targetParam as ReportTargetType)
    : undefined

  const params = {
    status: status === "all" ? undefined : status,
    targetType,
    pageNumber: url.getPage(),
    pageSize: 20,
  }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.admin.reports(params),
    queryFn: () => adminApi.reports(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader icon={FlagIcon} title="Reports" description="Act on the target first, then resolve the report." />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={status} onValueChange={(value) => url.set({ status: value === "Open" ? null : value })}>
          <TabsList>
            <TabsTrigger value="Open">Open</TabsTrigger>
            <TabsTrigger value="Resolved">Resolved</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
        <Select
          value={targetType ?? "all"}
          onValueChange={(value) => url.set({ target: value === "all" ? null : value })}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="What was reported">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Everything</SelectItem>
            {REPORT_TARGET_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t === "Contract" ? "Disputes" : `${reportTargetLabel[t]}s`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<FlagIcon />}
          title={status === "Open" ? "Nothing waiting" : "No reports"}
          description={status === "Open" ? "Every report has been dealt with." : "No report matches these filters."}
        />
      ) : (
        <>
          <ul className="divide-y rounded-xl border bg-card" aria-busy={isFetching}>
            {data.records.map((report) => (
              <li key={report.id}>
                <ReportRow report={report} />
              </li>
            ))}
          </ul>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}

function ReportRow({ report }: { report: AdminReport }) {
  const dispute = report.targetType === "Contract"
  return (
    <Link
      href={`/admin/reports/${report.id}`}
      className="flex flex-col gap-2 p-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-medium">
          {dispute ? "Dispute" : reportTargetLabel[report.targetType]} · {reportReasonLabel[report.reason]}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {report.reportedContent ?? report.details ?? (report.task ? report.task.title : "No details")}
        </p>
        <p className="text-xs text-muted-foreground">
          {fullName(report.reporter)} reported {fullName(report.reportedUser)} · {formatRelative(report.createdAt)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {report.outcome && <span className="text-xs text-muted-foreground">{reportOutcomeLabel[report.outcome]}</span>}
        <StatusBadge tone={reportStatusTone[report.status]}>{reportStatusLabel[report.status]}</StatusBadge>
      </div>
    </Link>
  )
}
