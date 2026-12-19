"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { CountBadge } from "@/components/layout/count-badge"
import { isActive, NAV_ITEMS } from "@/components/layout/nav-items"
import { useUnreadMessageCount } from "@/hooks/use-unread-counts"
import { cn } from "@/lib/utils"

/** The desktop navigation. Reads the path, so it renders inside <Suspense> (see AppHeader). */
export function MainNav() {
  const pathname = usePathname()
  const { data: unreadMessages } = useUnreadMessageCount()

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-muted text-foreground",
            )}
          >
            {item.label}
            {item.badge === "messages" && <CountBadge count={unreadMessages} />}
          </Link>
        )
      })}
    </nav>
  )
}

/** Static links for the prerendered shell, before the path is known. */
export function MainNavFallback() {
  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="inline-flex h-8 items-center rounded-md px-2.5 text-sm font-medium text-muted-foreground"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
