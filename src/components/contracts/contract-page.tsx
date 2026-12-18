"use client"

import { ContractDetail } from "@/components/contracts/contract-detail"

/** The contract page: the contract itself, plus what other areas add to it. */
export function ContractPage({ contractId }: { contractId: string }) {
  return <ContractDetail contractId={contractId} />
}
