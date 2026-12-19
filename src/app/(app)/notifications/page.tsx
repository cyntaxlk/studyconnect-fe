import type { Metadata } from "next"
import { Suspense } from "react"

import { NotificationList } from "@/components/notifications/notification-list"
import { PageSkeleton } from "@/components/shared/states"

export const metadata: Metadata = { title: "Notifications" }

export default function NotificationsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NotificationList />
    </Suspense>
  )
}
