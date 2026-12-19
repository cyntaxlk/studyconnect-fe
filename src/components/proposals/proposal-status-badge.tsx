import { StatusBadge } from "@/components/shared/status-badge"
import type { ProposalStatus } from "@/lib/api/types"
import { proposalStatusLabel, proposalStatusTone } from "@/lib/labels"

export function ProposalStatusBadge({ status }: { status: ProposalStatus }) {
  return <StatusBadge tone={proposalStatusTone[status]}>{proposalStatusLabel[status]}</StatusBadge>
}
