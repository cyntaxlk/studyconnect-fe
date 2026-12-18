"use client"

import { ContractDetail } from "@/components/contracts/contract-detail"
import { ContractReviews } from "@/components/reviews/contract-reviews"

/** The contract page: the contract itself, plus what other areas add to it. */
export function ContractPage({ contractId }: { contractId: string }) {
  return (
    <ContractDetail
      contractId={contractId}
      extras={(contract, viewer) => <ContractReviews contract={contract} viewer={viewer} />}
    />
  )
}
