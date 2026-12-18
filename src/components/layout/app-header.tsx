import { PlusIcon } from "lucide-react"
import Link from "next/link"
import { Suspense } from "react"

import { MainNav, MainNavFallback } from "@/components/layout/main-nav"
import { MobileNav } from "@/components/layout/mobile-nav"
import { NotificationBell } from "@/components/layout/notification-bell"
import { UserMenu } from "@/components/layout/user-menu"
import { Logo } from "@/components/shared/logo"
import { Button } from "@/components/ui/button"

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4">
        <Suspense fallback={null}>
          <MobileNav />
        </Suspense>
        <Logo href="/dashboard" className="mr-4" />
        <Suspense fallback={<MainNavFallback />}>
          <MainNav />
        </Suspense>
        <div className="ml-auto flex items-center gap-1">
          <Button asChild size="sm" className="mr-1 hidden sm:inline-flex">
            <Link href="/tasks/new">
              <PlusIcon /> Post a task
            </Link>
          </Button>
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}
