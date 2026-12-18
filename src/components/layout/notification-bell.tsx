"use client"

import { BellIcon } from "lucide-react"
import Link from "next/link"

import { CountBadge } from "@/components/layout/count-badge"
import { Button } from "@/components/ui/button"
import { useUnreadNotificationCount } from "@/hooks/use-unread-counts"

export function NotificationBell() {
  const { data: count } = useUnreadNotificationCount()
  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link href="/notifications" aria-label={count ? `Notifications, ${count} unread` : "Notifications"}>
        <BellIcon />
        <CountBadge count={count} className="absolute top-0.5 right-0.5" />
      </Link>
    </Button>
  )
}
