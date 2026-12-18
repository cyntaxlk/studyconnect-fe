"use client"

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { InboxIcon, MailWarningIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { ProposalCard } from "@/components/proposals/proposal-card"
import { ProposalForm } from "@/components/proposals/proposal-form"
import { Pager } from "@/components/shared/pager"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import type { ProposalStatus, Task } from "@/lib/api/types"
import { isOverdue } from "@/lib/format"

/** The proposals part of a task page: every proposal for its requester, your own (or the form) for anyone else. */
export function TaskProposals({ task, isOwner }: { task: Task; isOwner: boolean }) {
  if (task.status === "Draft") return null
  return isOwner ? <RequesterProposals task={task} /> : <WorkerProposal task={task} />
}

const FILTERS: { value: ProposalStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "Pending", label: "Pending" },
  { value: "Accepted", label: "Accepted" },
  { value: "Declined", label: "Declined" },
]

function RequesterProposals({ task }: { task: Task }) {
  const [filter, setFilter] = useState<ProposalStatus | "all">("all")
  const [pageNumber, setPageNumber] = useState(0)
  const params = { status: filter === "all" ? undefined : filter, pageNumber, pageSize: 10 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.tasks.proposals(task.id, params),
    queryFn: () => tasksApi.proposals(task.id, params),
    placeholderData: keepPreviousData,
  })

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">
          Proposals
          {data && filter === "all" ? <span className="ml-1.5 text-muted-foreground">{data.totalRecords}</span> : null}
        </h2>
        <Tabs
          value={filter}
          onValueChange={(value) => {
            setFilter(value as ProposalStatus | "all")
            setPageNumber(0)
          }}
        >
          <TabsList>
            {FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      {isPending ? (
        <ListSkeleton rows={2} />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState
          icon={<InboxIcon />}
          title={filter === "all" ? "No proposals yet" : "Nothing here"}
          description={
            filter === "all" && task.status === "Open" ? "People who can help will send offers here." : undefined
          }
        />
      ) : (
        <div className="space-y-3" aria-busy={isFetching}>
          {data.records.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} viewer="requester" currency={task.currency} />
          ))}
          <Pager page={data} onPageChange={setPageNumber} isFetching={isFetching} />
        </div>
      )}
    </section>
  )
}

function WorkerProposal({ task }: { task: Task }) {
  const queryClient = useQueryClient()
  const { data: user } = useCurrentUser()
  const params = { pageNumber: 0, pageSize: 20 }
  const { data, error, isPending, refetch } = useQuery({
    queryKey: queryKeys.tasks.proposals(task.id, params),
    queryFn: () => tasksApi.proposals(task.id, params),
  })
  const submit = useMutation({
    mutationFn: (fields: { price: number; message: string }) => tasksApi.propose(task.id, fields),
    meta: { toastError: false },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.detail(task.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.all })
      toast.success("Proposal sent. You'll be notified if it's accepted.")
    },
  })

  if (isPending) return <ListSkeleton rows={1} />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const mine = data.records
  const live = mine.find((p) => p.status === "Pending" || p.status === "Accepted")
  const history = mine.filter((p) => p !== live)
  const everAccepted = mine.some((p) => p.status === "Accepted")
  const canPropose = !live && !everAccepted && task.status === "Open" && !task.takenDownAt && !isOverdue(task.deadline)

  return (
    <section className="space-y-4">
      {live && (
        <>
          <h2 className="font-semibold">Your proposal</h2>
          <ProposalCard proposal={live} viewer="worker" currency={task.currency} />
        </>
      )}

      {canPropose && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Send a proposal</CardTitle>
            <CardDescription>Name your price and tell the requester how you&apos;d do it.</CardDescription>
          </CardHeader>
          <CardContent>
            {user && !user.emailVerified ? (
              <Alert>
                <MailWarningIcon />
                <AlertDescription>Verify your email to send proposals. The link is in your inbox.</AlertDescription>
              </Alert>
            ) : (
              <ProposalForm
                currency={task.currency}
                budget={task.budget}
                submitLabel="Send proposal"
                onSubmit={(fields) => submit.mutateAsync(fields)}
              />
            )}
          </CardContent>
        </Card>
      )}

      {!live && !canPropose && history.length === 0 && task.status !== "Open" && (
        <p className="text-sm text-muted-foreground">This task is not taking proposals.</p>
      )}

      {history.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Earlier proposals</h3>
          {history.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} viewer="worker" currency={task.currency} />
          ))}
        </div>
      )}
    </section>
  )
}
