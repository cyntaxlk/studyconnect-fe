import { StatusBadge } from "@/components/shared/status-badge"
import type { ContractStatus } from "@/lib/api/types"
import { contractStatusLabel, contractStatusTone } from "@/lib/labels"

export function ContractStatusBadge({ status }: { status: ContractStatus }) {
  return <StatusBadge tone={contractStatusTone[status]}>{contractStatusLabel[status]}</StatusBadge>
}
