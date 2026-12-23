"use client"

import { useQueryClient } from "@tanstack/react-query"
import { FlagIcon, LogOutIcon, SettingsIcon, ShieldIcon, UserIcon, WalletIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { CountBadge } from "@/components/layout/count-badge"
import { ThemeSubmenu } from "@/components/shared/theme-toggle"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { useOpenReportCount } from "@/hooks/use-unread-counts"
import { authApi } from "@/lib/api/auth"
import { fullName } from "@/lib/format"

export function UserMenu() {
  const { data: user, isPending } = useCurrentUser()
  const isAdmin = user?.role === "Admin"
  const { data: openReports } = useOpenReportCount(isAdmin)
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const router = useRouter()
  useResetOnHide(() => setOpen(false))

  async function signOut() {
    await authApi.logout().catch(() => undefined)
    queryClient.clear()
    router.replace("/login")
    router.refresh()
  }

  if (isPending || !user) return <Skeleton className="size-8 rounded-full" />

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label="Account menu">
          <UserAvatar user={user} />
          {isAdmin && <CountBadge count={openReports} className="absolute -top-1 -right-1" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <div className="truncate text-sm font-medium text-foreground">{fullName(user)}</div>
          <div className="truncate text-xs text-muted-foreground">{user.email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href={`/users/${user.id}`}>
              <UserIcon /> Public profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/settings">
              <SettingsIcon /> Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/payments">
              <WalletIcon /> Payments
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/reports">
              <FlagIcon /> My reports
            </Link>
          </DropdownMenuItem>
          {isAdmin && (
            <DropdownMenuItem asChild>
              <Link href="/admin">
                <ShieldIcon /> Admin
                <CountBadge count={openReports} className="ml-auto" />
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <ThemeSubmenu />
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
