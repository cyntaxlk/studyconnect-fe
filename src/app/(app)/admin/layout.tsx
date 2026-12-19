import type { Metadata } from "next"
import { Suspense } from "react"

import { AdminShell } from "@/components/admin/admin-shell"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · StudyConnect" } }

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  )
}
