"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { proposalsApi } from "@/lib/api/proposals"
import { queryKeys } from "@/lib/api/query-keys"
import type { ProposalFields } from "@/lib/api/types"

/**
 * Every action on a proposal. Each one changes proposals and the task they are on; accepting also starts a contract and
 * carries the conversation on, so it refreshes those areas too.
 */
export function useProposalActions() {
  const queryClient = useQueryClient()
  const router = useRouter()

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.proposals.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all })
  }

  const update = useMutation({
    mutationFn: ({ proposalId, fields }: { proposalId: string; fields: ProposalFields }) =>
      proposalsApi.update(proposalId, fields),
    meta: { toastError: false },
    onSuccess: () => {
      refresh()
      toast.success("Proposal updated.")
    },
  })

  const withdraw = useMutation({
    mutationFn: (proposalId: string) => proposalsApi.withdraw(proposalId),
    onSuccess: () => {
      refresh()
      toast.success("Proposal withdrawn.")
    },
  })

  const decline = useMutation({
    mutationFn: (proposalId: string) => proposalsApi.decline(proposalId),
    onSuccess: () => {
      refresh()
      toast.success("Proposal declined.")
    },
  })

  const accept = useMutation({
    mutationFn: (proposalId: string) => proposalsApi.accept(proposalId),
    onSuccess: (contract) => {
      refresh()
      queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all })
      queryClient.setQueryData(queryKeys.contracts.detail(contract.id), contract)
      toast.success(
        contract.awaitingPayment
          ? "Proposal accepted. Pay now so the worker can start."
          : "Proposal accepted. The contract has started.",
      )
      router.push(`/contracts/${contract.id}`)
    },
  })

  return { update, withdraw, decline, accept }
}
