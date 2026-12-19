import type { Metadata } from "next"
import { Suspense, use } from "react"

import { PageSkeleton } from "@/components/shared/states"
import { ProfilePage } from "@/components/users/profile-page"

export const metadata: Metadata = { title: "Profile" }

function ProfileRoute({ params }: { params: PageProps<"/users/[userId]">["params"] }) {
  const { userId } = use(params)
  return <ProfilePage userId={userId} />
}

export default function Page({ params }: PageProps<"/users/[userId]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileRoute params={params} />
    </Suspense>
  )
}
