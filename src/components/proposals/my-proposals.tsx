"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { BriefcaseIcon } from "lucide-react"
import Link from "next/link"

import { ProposalCard } from "@/components/proposals/proposal-card"
import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlState } from "@/hooks/use-url-state"
import { proposalsApi } from "@/lib/api/proposals"
import { queryKeys } from "@/lib/api/query-keys"
import { PROPOSAL_STATUSES, type ProposalStatus } from "@/lib/api/types"
import { proposalStatusLabel } from "@/lib/labels"

export function MyProposals() {
  const url = useUrlState()
  const statusParam = url.get("status")
  const status = PROPOSAL_STATUSES.includes(statusParam as ProposalStatus) ? (statusParam as ProposalStatus) : undefined
  const params = { status, pageNumber: url.getPage(), pageSize: 20 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.proposals.mine(params),
    queryFn: () => proposalsApi.mine(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader icon={BriefcaseIcon} title="Proposals" description="Offers you sent on other people's tasks." />
      <div className="-mx-4 overflow-x-auto px-4">
        <Tabs value={status ?? "all"} onValueChange={(value) => url.set({ status: value === "all" ? null : value })}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            {PROPOSAL_STATUSES.map((s) => (
              <TabsTrigger key={s} value={s}>
                {proposalStatusLabel[s]}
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
          icon={<BriefcaseIcon />}
          title={status ? `No ${proposalStatusLabel[status].toLowerCase()} proposals` : "No proposals yet"}
          description="Find an open task you can do and send the requester an offer."
          action={
            <Button asChild size="sm">
              <Link href="/tasks">Find work</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3" aria-busy={isFetching}>
          {data.records.map((proposal) => (
            <ProposalCard key={proposal.id} proposal={proposal} viewer="worker" showTask />
          ))}
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </div>
      )}
    </div>
  )
}
