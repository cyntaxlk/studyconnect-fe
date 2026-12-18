"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react"
import Link from "next/link"
import { useId } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import {
  AdminCancelContractButton,
  ReviewModerationButton,
  TaskModerationButton,
  UserModerationButton,
} from "@/components/admin/admin-buttons"
import { useAdminActions } from "@/components/admin/use-admin-actions"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserLink } from "@/components/shared/user-link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { adminApi } from "@/lib/api/admin"
import { contractsApi, reviewsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import type { AdminReport } from "@/lib/api/types"
import { formatDateTime, fullName, pluralize } from "@/lib/format"
import {
  reportOutcomeLabel,
  reportReasonLabel,
  reportStatusLabel,
  reportStatusTone,
  reportTargetLabel,
} from "@/lib/labels"
import { handleFormError } from "@/lib/forms"
import { reasonSchema } from "@/lib/validation"

export function AdminReportDetail({ reportId }: { reportId: string }) {
  const {
    data: report,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.admin.report(reportId),
    queryFn: () => adminApi.report(reportId),
  })

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const dispute = report.targetType === "Contract"

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Reports
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">
          {dispute ? "Dispute" : `Report on a ${reportTargetLabel[report.targetType].toLowerCase()}`}
        </h1>
        <StatusBadge tone={reportStatusTone[report.status]}>{reportStatusLabel[report.status]}</StatusBadge>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{reportReasonLabel[report.reason]}</CardTitle>
              <CardDescription>
                Sent {formatDateTime(report.createdAt)} by {fullName(report.reporter)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1">
                <p className="font-medium">What they said</p>
                <p className="break-words whitespace-pre-wrap text-muted-foreground">
                  {report.details ?? "They gave no details."}
                </p>
              </div>
              {report.reportedContent && (
                <div className="space-y-1">
                  <p className="font-medium">The {reportTargetLabel[report.targetType].toLowerCase()} as it was then</p>
                  <blockquote className="rounded-lg border-l-4 bg-muted/50 px-3 py-2 break-words whitespace-pre-wrap">
                    {report.reportedContent}
                  </blockquote>
                </div>
              )}
              <TargetLinks report={report} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Act on it</CardTitle>
              <CardDescription>Each action asks for a reason and goes in the admin log.</CardDescription>
            </CardHeader>
            <CardContent>
              <TargetActions report={report} />
            </CardContent>
          </Card>

          {report.status === "Open" ? <ResolveForm report={report} /> : <Resolution report={report} />}
        </div>

        <aside className="space-y-4">
          <Card>
            <CardContent className="space-y-4 text-sm">
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">Reported by</p>
                <UserLink user={report.reporter} />
                <Link
                  href={`/admin/users/${report.reporter.id}`}
                  className="block text-xs text-muted-foreground hover:underline"
                >
                  Account details
                </Link>
              </div>
              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">{dispute ? "Against" : "About"}</p>
                <UserLink user={report.reportedUser} />
                <Link
                  href={`/admin/users/${report.reportedUser.id}`}
                  className="block text-xs text-muted-foreground hover:underline"
                >
                  Account details
                </Link>
              </div>
              {report.task && (
                <div className="space-y-1.5">
                  <p className="text-xs text-muted-foreground">Task</p>
                  <Link
                    href={`/tasks/${report.task.id}`}
                    className="font-medium hover:underline hover:underline-offset-4"
                  >
                    {report.task.title}
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  )
}

function TargetLinks({ report }: { report: AdminReport }) {
  const links: { href: string; label: string }[] = []
  switch (report.targetType) {
    case "Task":
      links.push({ href: `/tasks/${report.targetId}`, label: "Open the task" })
      break
    case "User":
      links.push({ href: `/users/${report.targetId}`, label: "Open the profile" })
      break
    case "Review":
      links.push({ href: `/users/${report.reportedUser.id}`, label: "Open the reviewer's profile" })
      break
    case "Contract":
      links.push({ href: `/contracts/${report.targetId}`, label: "Open the contract" })
      links.push({ href: `/admin/contracts/${report.targetId}`, label: "Contract history" })
      break
  }
  if (report.conversationId) {
    links.push({ href: `/messages/${report.conversationId}`, label: "Read the conversation" })
  }
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => (
        <Button key={link.href} asChild variant="outline" size="sm">
          <Link href={link.href}>
            <ExternalLinkIcon /> {link.label}
          </Link>
        </Button>
      ))}
    </div>
  )
}

/** The moderation buttons for the reported thing, which need its current state. */
function TargetActions({ report }: { report: AdminReport }) {
  const { targetType, targetId } = report
  const task = useQuery({
    queryKey: queryKeys.tasks.detail(targetId),
    queryFn: () => tasksApi.get(targetId),
    enabled: targetType === "Task",
  })
  const review = useQuery({
    queryKey: queryKeys.reviews.detail(targetId),
    queryFn: () => reviewsApi.get(targetId),
    enabled: targetType === "Review",
  })
  const contract = useQuery({
    queryKey: queryKeys.contracts.detail(targetId),
    queryFn: () => contractsApi.get(targetId),
    enabled: targetType === "Contract",
  })
  const account = useQuery({
    queryKey: queryKeys.admin.user(report.reportedUser.id),
    queryFn: () => adminApi.user(report.reportedUser.id),
  })

  const loading =
    account.isPending ||
    (targetType === "Task" && task.isPending) ||
    (targetType === "Review" && review.isPending) ||
    (targetType === "Contract" && contract.isPending)
  if (loading) return <Spinner />

  const contractOpen = contract.data && (contract.data.status === "Active" || contract.data.status === "Delivered")

  return (
    <div className="flex flex-wrap gap-2">
      {task.data && <TaskModerationButton taskId={task.data.id} takenDown={!!task.data.takenDownAt} />}
      {review.data && <ReviewModerationButton reviewId={review.data.id} takenDown={!!review.data.takenDownAt} />}
      {contractOpen && <AdminCancelContractButton contractId={targetId} />}
      {contract.data && !contractOpen && (
        <p className="w-full text-sm text-muted-foreground">The contract is no longer running.</p>
      )}
      {account.data && account.data.role !== "Admin" && (
        <UserModerationButton userId={account.data.id} suspended={!!account.data.suspendedAt} />
      )}
    </div>
  )
}

const resolveSchema = z.object({
  outcome: z.enum(["ActionTaken", "NoAction"], { message: "Choose an outcome." }),
  reason: reasonSchema,
})

function ResolveForm({ report }: { report: AdminReport }) {
  const id = useId()
  const { resolveReport } = useAdminActions()
  const others = useQuery({
    queryKey: queryKeys.admin.reports({ status: "Open", targetType: report.targetType, targetId: report.targetId }),
    queryFn: () =>
      adminApi.reports({ status: "Open", targetType: report.targetType, targetId: report.targetId, pageSize: 1 }),
    select: (page) => page.totalRecords - 1,
  })
  const form = useForm<z.infer<typeof resolveSchema>>({
    resolver: zodResolver(resolveSchema),
    defaultValues: { outcome: undefined, reason: "" },
  })

  const submit = form.handleSubmit((values) =>
    resolveReport
      .mutateAsync({ reportId: report.id, ...values })
      .catch((error) => handleFormError(error, form.setError, ["outcome", "reason"])),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Resolve</CardTitle>
        <CardDescription>
          The reporter is told the outcome, never your note.
          {!!others.data && others.data > 0 && (
            <> {pluralize(others.data, "other open report")} on the same target will be resolved with it.</>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate className="space-y-4">
          <FieldGroup>
            <FieldSet data-invalid={!!form.formState.errors.outcome}>
              <FieldLegend variant="label">Outcome</FieldLegend>
              <Controller
                control={form.control}
                name="outcome"
                render={({ field }) => (
                  <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="gap-2">
                    {(["ActionTaken", "NoAction"] as const).map((outcome) => (
                      <Field key={outcome} orientation="horizontal">
                        <RadioGroupItem value={outcome} id={`${id}-${outcome}`} />
                        <FieldLabel htmlFor={`${id}-${outcome}`} className="font-normal">
                          {reportOutcomeLabel[outcome]}
                        </FieldLabel>
                      </Field>
                    ))}
                  </RadioGroup>
                )}
              />
              <FieldError errors={[form.formState.errors.outcome]} />
            </FieldSet>
            <Field data-invalid={!!form.formState.errors.reason}>
              <FieldLabel htmlFor={`${id}-reason`}>Note for the admin log</FieldLabel>
              <Textarea
                id={`${id}-reason`}
                rows={3}
                aria-invalid={!!form.formState.errors.reason}
                {...form.register("reason")}
              />
              <FieldError errors={[form.formState.errors.reason]} />
            </Field>
          </FieldGroup>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            Resolve report
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function Resolution({ report }: { report: AdminReport }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{report.outcome ? reportOutcomeLabel[report.outcome] : "Resolved"}</CardTitle>
        <CardDescription>
          {report.resolvedAt && <>Resolved {formatDateTime(report.resolvedAt)}</>}
          {report.resolvedBy && <> by {fullName(report.resolvedBy)}</>}
        </CardDescription>
      </CardHeader>
      {report.resolutionNote && (
        <CardContent>
          <p className="text-sm break-words whitespace-pre-wrap">{report.resolutionNote}</p>
        </CardContent>
      )}
    </Card>
  )
}
