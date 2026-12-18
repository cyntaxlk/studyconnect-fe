import type { Metadata } from "next"
import { Suspense } from "react"

import { MyContracts } from "@/components/contracts/my-contracts"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Contracts" }

export default function ContractsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyContracts />
    </Suspense>
  )
}
