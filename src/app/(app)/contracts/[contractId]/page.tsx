import type { Metadata } from "next"
import { Suspense, use } from "react"

import { ContractPage } from "@/components/contracts/contract-page"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Contract" }

function ContractRoute({ params }: { params: PageProps<"/contracts/[contractId]">["params"] }) {
  const { contractId } = use(params)
  return <ContractPage contractId={contractId} />
}

export default function Page({ params }: PageProps<"/contracts/[contractId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ContractRoute params={params} />
    </Suspense>
  )
}
