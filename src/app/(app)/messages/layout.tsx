import { Suspense } from "react"

import { MessagesShell } from "@/components/messages/messages-shell"
import { PageSkeleton } from "@/components/shared/states"

export default function MessagesLayout({ children }: LayoutProps<"/messages">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <MessagesShell>{children}</MessagesShell>
    </Suspense>
  )
}
