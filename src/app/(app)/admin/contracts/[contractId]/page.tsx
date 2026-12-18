import type { Metadata } from "next"
import { Suspense, use } from "react"

import { ContractHistory } from "@/components/admin/contract-history"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Contract history" }

function HistoryRoute({ params }: { params: PageProps<"/admin/contracts/[contractId]">["params"] }) {
  const { contractId } = use(params)
  return <ContractHistory contractId={contractId} />
}

export default function Page({ params }: PageProps<"/admin/contracts/[contractId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HistoryRoute params={params} />
    </Suspense>
  )
}
