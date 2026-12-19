import type { Metadata } from "next"
import { Suspense, use } from "react"

import { AdminUserDetail } from "@/components/admin/admin-user-detail"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Account" }

function UserRoute({ params }: { params: PageProps<"/admin/users/[userId]">["params"] }) {
  const { userId } = use(params)
  return <AdminUserDetail userId={userId} />
}

export default function Page({ params }: PageProps<"/admin/users/[userId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UserRoute params={params} />
    </Suspense>
  )
}
