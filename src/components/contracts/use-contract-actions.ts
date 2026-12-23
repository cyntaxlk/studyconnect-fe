"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { ApiError } from "@/lib/api/client"
import { contractsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import type { Contract } from "@/lib/api/types"

/**
 * Contract actions. Each answers with the contract, which goes straight into the cache; lists and the task refresh. A 409
 * usually means the other side, or PayHere, changed the contract first, so it is read again.
 */
export function useContractActions(contractId: string) {
  const queryClient = useQueryClient()

  const onChanged = (contract: Contract) => {
    queryClient.setQueryData(queryKeys.contracts.detail(contract.id), contract)
    queryClient.invalidateQueries({ queryKey: queryKeys.contracts.all, refetchType: "inactive" })
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
  }
  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 409)
      queryClient.invalidateQueries({ queryKey: queryKeys.contracts.detail(contractId) })
  }

  const deliver = useMutation({
    mutationFn: (body: { message: string; fileIds: string[] }) => contractsApi.deliver(contractId, body),
    meta: { toastError: false },
    onError,
    onSuccess: (contract) => {
      onChanged(contract)
      toast.success("Work delivered. The requester has been told.")
    },
  })
  const approve = useMutation({
    mutationFn: () => contractsApi.approve(contractId),
    onError,
    onSuccess: (contract) => {
      onChanged(contract)
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all })
      toast.success("Work approved. The contract is complete.")
    },
  })
  const requestChanges = useMutation({
    mutationFn: (feedback: string) => contractsApi.requestChanges(contractId, feedback),
    onError,
    onSuccess: (contract) => {
      onChanged(contract)
      toast.success("Changes requested. The worker has been told.")
    },
  })
  const cancel = useMutation({
    mutationFn: (reason: string) => contractsApi.cancel(contractId, reason),
    onError,
    onSuccess: (contract) => {
      onChanged(contract)
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.all })
      toast.success(
        contract.paidAt
          ? "Contract cancelled. The task is open again and the requester will be refunded."
          : "Contract cancelled. The task is open again.",
      )
      queryClient.invalidateQueries({ queryKey: queryKeys.payments.all })
    },
  })

  return { deliver, approve, requestChanges, cancel }
}
