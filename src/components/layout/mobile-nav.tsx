"use client"

import { MenuIcon, PlusIcon, ShieldIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"

import { CountBadge } from "@/components/layout/count-badge"
import { isActive, MESSAGES_ITEM, NAV_ITEMS } from "@/components/layout/nav-items"
import { Logo } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { useUnreadMessageCount } from "@/hooks/use-unread-counts"
import { cn } from "@/lib/utils"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { data: unreadMessages } = useUnreadMessageCount()
  const { data: user } = useCurrentUser()
  useResetOnHide(() => setOpen(false))

  const linkClass = (active: boolean) =>
    cn(
      "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
      active && "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary",
    )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle asChild>
            <div>
              <Logo href="/dashboard" />
            </div>
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 p-3" aria-label="Main">
          <Button asChild className="mb-2 justify-start" onClick={() => setOpen(false)}>
            <Link href="/tasks/new">
              <PlusIcon /> Post a task
            </Link>
          </Button>
          {[...NAV_ITEMS, MESSAGES_ITEM].map((item) => {
            const active = isActive(pathname, item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={linkClass(active)}
              >
                <item.icon className="size-4" />
                <span className="flex-1">{item.label}</span>
                {item.badge === "messages" && <CountBadge count={unreadMessages} />}
              </Link>
            )
          })}
          {user?.role === "Admin" && (
            <>
              <Separator className="my-2" />
              <Link href="/admin" onClick={() => setOpen(false)} className={linkClass(pathname.startsWith("/admin"))}>
                <ShieldIcon className="size-4" /> Admin
              </Link>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
