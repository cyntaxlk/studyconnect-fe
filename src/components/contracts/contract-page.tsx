"use client"

import { ContractDetail } from "@/components/contracts/contract-detail"
import { ContractChatCard } from "@/components/messages/contract-chat-card"
import { ReportButton } from "@/components/reports/report-button"
import { ContractReviews } from "@/components/reviews/contract-reviews"

/** The contract page: the contract itself, plus what other areas add to it. */
export function ContractPage({ contractId }: { contractId: string }) {
  return (
    <ContractDetail
      contractId={contractId}
      actions={(contract, viewer) =>
        viewer !== "other" &&
        (contract.status === "Active" || contract.status === "Delivered") && (
          <ReportButton targetType="Contract" targetId={contract.id} label="Dispute" />
        )
      }
      extras={(contract, viewer) => (
        <>
          {viewer !== "other" && <ContractChatCard contract={contract} otherIsWorker={viewer === "requester"} />}
          <ContractReviews contract={contract} viewer={viewer} />
        </>
      )}
    />
  )
}
