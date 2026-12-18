import type { Metadata } from "next"
import { Suspense } from "react"

import { MyProposals } from "@/components/proposals/my-proposals"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Proposals" }

export default function ProposalsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MyProposals />
    </Suspense>
  )
}
