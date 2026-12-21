"use client"

import { MessageSquareIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { CountBadge } from "@/components/layout/count-badge"
import { isActive, MESSAGES_ITEM } from "@/components/layout/nav-items"
import { Button } from "@/components/ui/button"
import { useUnreadMessageCount } from "@/hooks/use-unread-counts"
import { cn } from "@/lib/utils"

/** Messages, on the right of the header: an icon with the unread count, and its label from `lg` up. */
export function MessagesLink({ active }: { active?: boolean }) {
  const { data: count } = useUnreadMessageCount()
  return (
    <Button
      variant="ghost"
      asChild
      className={cn("px-2 lg:px-2.5", active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary")}
    >
      <Link
        href={MESSAGES_ITEM.href}
        aria-current={active ? "page" : undefined}
        aria-label={count ? `Messages, ${count} unread` : "Messages"}
      >
        <span className="relative">
          <MessageSquareIcon />
          <CountBadge count={count} className="absolute -top-2 -right-2.5 lg:hidden" />
        </span>
        <span className="hidden lg:inline">Messages</span>
        <CountBadge count={count} className="hidden lg:inline-flex" />
      </Link>
    </Button>
  )
}

/** Reads the path to mark itself current, so it renders inside <Suspense> with a plain MessagesLink as fallback. */
export function MessagesNavLink() {
  const pathname = usePathname()
  return <MessagesLink active={isActive(pathname, MESSAGES_ITEM.href)} />
}
