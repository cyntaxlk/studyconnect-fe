"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { FileSignatureIcon } from "lucide-react"

import { ContractCard } from "@/components/contracts/contract-card"
import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useUrlState } from "@/hooks/use-url-state"
import { contractsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import { CONTRACT_ROLES, CONTRACT_STATUSES, type ContractRole, type ContractStatus } from "@/lib/api/types"
import { contractStatusLabel } from "@/lib/labels"

export function MyContracts() {
  const url = useUrlState()
  const { data: user } = useCurrentUser()
  const roleParam = url.get("role")
  const statusParam = url.get("status")
  const role = CONTRACT_ROLES.includes(roleParam as ContractRole) ? (roleParam as ContractRole) : undefined
  const status = CONTRACT_STATUSES.includes(statusParam as ContractStatus) ? (statusParam as ContractStatus) : undefined

  const params = { role, status, pageNumber: url.getPage(), pageSize: 20 }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.contracts.mine(params),
    queryFn: () => contractsApi.mine(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader
        icon={FileSignatureIcon}
        title="Contracts"
        description="Work agreed on accepted proposals, from both sides."
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={role ?? "all"} onValueChange={(value) => url.set({ role: value === "all" ? null : value })}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="Worker">I&apos;m working</TabsTrigger>
            <TabsTrigger value="Requester">I requested</TabsTrigger>
          </TabsList>
        </Tabs>
        <Select value={status ?? "all"} onValueChange={(value) => url.set({ status: value === "all" ? null : value })}>
          <SelectTrigger className="w-full sm:w-44" aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any status</SelectItem>
            {CONTRACT_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {contractStatusLabel[s]}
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
          icon={<FileSignatureIcon />}
          title="No contracts here"
          description="A contract starts when a requester accepts a proposal."
        />
      ) : (
        <div className="space-y-3" aria-busy={isFetching}>
          {data.records.map((contract) => (
            <ContractCard key={contract.id} contract={contract} userId={user?.id} />
          ))}
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </div>
      )}
    </div>
  )
}
