"use client"

import { HistoryIcon } from "lucide-react"
import Link from "next/link"

import { ContractDetail } from "@/components/contracts/contract-detail"
import { ContractChatCard } from "@/components/messages/contract-chat-card"
import { ReportButton } from "@/components/reports/report-button"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/use-current-user"
import { ContractReviews } from "@/components/reviews/contract-reviews"

/** The contract page: the contract itself, plus what other areas add to it. */
export function ContractPage({ contractId }: { contractId: string }) {
  const { data: user } = useCurrentUser()
  return (
    <ContractDetail
      contractId={contractId}
      actions={(contract, viewer) => (
        <>
          {viewer !== "other" && (contract.status === "Active" || contract.status === "Delivered") && (
            <ReportButton targetType="Contract" targetId={contract.id} label="Dispute" />
          )}
          {user?.role === "Admin" && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/admin/contracts/${contract.id}`}>
                <HistoryIcon /> History
              </Link>
            </Button>
          )}
        </>
      )}
      extras={(contract, viewer) => (
        <>
          {viewer !== "other" && <ContractChatCard contract={contract} otherIsWorker={viewer === "requester"} />}
          <ContractReviews contract={contract} viewer={viewer} />
        </>
      )}
    />
  )
}
