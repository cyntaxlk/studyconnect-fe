"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { isActive, NAV_ITEMS, type NavItem } from "@/components/layout/nav-items"
import { cn } from "@/lib/utils"

const tabClass =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&_svg]:size-4"

function Tab({ item, active }: { item: NavItem; active?: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(tabClass, active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary")}
    >
      <item.icon aria-hidden />
      {item.label}
    </Link>
  )
}

/** The desktop navigation. Reads the path, so it renders inside <Suspense> (see AppHeader). */
export function MainNav() {
  const pathname = usePathname()
  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <Tab key={item.href} item={item} active={isActive(pathname, item.href)} />
      ))}
    </nav>
  )
}

/** Static links for the prerendered shell, before the path is known. */
export function MainNavFallback() {
  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
      {NAV_ITEMS.map((item) => (
        <Tab key={item.href} item={item} />
      ))}
    </nav>
  )
}
