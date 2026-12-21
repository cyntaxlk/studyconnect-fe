"use client"

import { useQuery } from "@tanstack/react-query"
import { ClipboardListIcon, FileSignatureIcon, PlusIcon, SearchIcon, SendIcon, SparklesIcon } from "lucide-react"
import Link from "next/link"

import { ContractCard } from "@/components/contracts/contract-card"
import { DashboardSection } from "@/components/dashboard/dashboard-section"
import { StatCard } from "@/components/dashboard/stat-card"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { TaskCard } from "@/components/tasks/task-card"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/use-current-user"
import { contractsApi } from "@/lib/api/contracts"
import { proposalsApi } from "@/lib/api/proposals"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

export function Dashboard() {
  const { data: user } = useCurrentUser()

  const openTasksParams = { status: "Open" as const, pageNumber: 0, pageSize: 1 }
  const openTasks = useQuery({
    queryKey: queryKeys.tasks.mine(openTasksParams),
    queryFn: () => tasksApi.mine(openTasksParams),
  })
  const recentParams = { pageNumber: 0, pageSize: 4 }
  const recentTasks = useQuery({
    queryKey: queryKeys.tasks.mine(recentParams),
    queryFn: () => tasksApi.mine(recentParams),
  })

  const pendingParams = { status: "Pending" as const, pageNumber: 0, pageSize: 1 }
  const pendingProposals = useQuery({
    queryKey: queryKeys.proposals.mine(pendingParams),
    queryFn: () => proposalsApi.mine(pendingParams),
  })
  const activeParams = { status: "Active" as const, pageNumber: 0, pageSize: 5 }
  const activeContracts = useQuery({
    queryKey: queryKeys.contracts.mine(activeParams),
    queryFn: () => contractsApi.mine(activeParams),
  })
  const deliveredParams = { status: "Delivered" as const, pageNumber: 0, pageSize: 5 }
  const deliveredContracts = useQuery({
    queryKey: queryKeys.contracts.mine(deliveredParams),
    queryFn: () => contractsApi.mine(deliveredParams),
  })

  const runningCount =
    activeContracts.data && deliveredContracts.data
      ? activeContracts.data.totalRecords + deliveredContracts.data.totalRecords
      : undefined
  // Delivered first: those wait on someone's review.
  const running = [...(deliveredContracts.data?.records ?? []), ...(activeContracts.data?.records ?? [])].slice(0, 5)
  const runningPending = activeContracts.isPending || deliveredContracts.isPending
  const runningError = activeContracts.error ?? deliveredContracts.error

  return (
    <div className="space-y-8">
      <PageHeader
        icon={SparklesIcon}
        // The greeting needs the browser's clock; the user loads in the browser only, so the prerendered HTML never has it.
        title={user ? `${greeting()}, ${user.firstName}` : "Dashboard"}
        description="Here's what's happening with your work."
        actions={
          <>
            <Button variant="outline" asChild>
              <Link href="/tasks">
                <SearchIcon /> Find work
              </Link>
            </Button>
            <Button asChild>
              <Link href="/tasks/new">
                <PlusIcon /> Post a task
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          href="/my-tasks?status=Open"
          label="Open tasks"
          icon={ClipboardListIcon}
          value={openTasks.data?.totalRecords}
          hint="Posted and taking proposals"
        />
        <StatCard
          href="/proposals?status=Pending"
          label="Pending proposals"
          icon={SendIcon}
          value={pendingProposals.data?.totalRecords}
          hint="Offers you sent, awaiting an answer"
        />
        <StatCard
          href="/contracts"
          label="Contracts in progress"
          icon={FileSignatureIcon}
          value={runningCount}
          hint="Active or awaiting approval"
        />
      </div>

      <DashboardSection title="Contracts in progress" href="/contracts">
        {runningPending ? (
          <ListSkeleton rows={2} />
        ) : runningError ? (
          <ErrorState
            error={runningError}
            onRetry={() => {
              void activeContracts.refetch()
              void deliveredContracts.refetch()
            }}
          />
        ) : running.length === 0 ? (
          <EmptyState title="Nothing in progress" description="Contracts appear here when a proposal is accepted." />
        ) : (
          <div className="space-y-3">
            {running.map((contract) => (
              <ContractCard key={contract.id} contract={contract} userId={user?.id} />
            ))}
          </div>
        )}
      </DashboardSection>

      <DashboardSection title="Your recent tasks" href="/my-tasks">
        {recentTasks.isPending ? (
          <ListSkeleton rows={2} />
        ) : recentTasks.error ? (
          <ErrorState error={recentTasks.error} onRetry={recentTasks.refetch} />
        ) : recentTasks.data.records.length === 0 ? (
          <EmptyState
            title="No tasks yet"
            description="Post a task to start getting proposals."
            action={
              <Button asChild size="sm">
                <Link href="/tasks/new">Post a task</Link>
              </Button>
            }
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {recentTasks.data.records.map((task) => (
              <TaskCard key={task.id} task={task} showStatus />
            ))}
          </div>
        )}
      </DashboardSection>
    </div>
  )
}
