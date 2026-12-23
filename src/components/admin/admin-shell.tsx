"use client"

import { ShieldIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { CountBadge } from "@/components/layout/count-badge"
import { EmptyState, PageSkeleton } from "@/components/shared/states"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/hooks/use-current-user"
import { useOpenReportCount } from "@/hooks/use-unread-counts"
import { cn } from "@/lib/utils"

const sections = [
  { href: "/admin", label: "Reports", match: (p: string) => p === "/admin" || p.startsWith("/admin/reports") },
  { href: "/admin/payments", label: "Payments", match: (p: string) => p.startsWith("/admin/payments") },
  { href: "/admin/users", label: "Users", match: (p: string) => p.startsWith("/admin/users") },
  { href: "/admin/actions", label: "Admin log", match: (p: string) => p.startsWith("/admin/actions") },
]

/**
 * The admin area's frame. The role check here only decides what to show: the API refuses admin endpoints to everyone
 * else. Reads the path, so it sits inside <Suspense>.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { data: user, isPending } = useCurrentUser()
  const pathname = usePathname()
  const { data: openReports } = useOpenReportCount(user?.role === "Admin")

  if (isPending) return <PageSkeleton />
  if (user?.role !== "Admin") {
    return (
      <EmptyState
        icon={<ShieldIcon />}
        title="Admins only"
        description="This part of StudyConnect is for moderators."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to the dashboard</Link>
          </Button>
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <nav aria-label="Admin" className="-mx-1 overflow-x-auto">
        <ul className="flex w-max gap-1 border-b px-1">
          {sections.map((section) => {
            const active = section.match(pathname)
            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                    active
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {section.label}
                  {section.href === "/admin" && <CountBadge count={openReports} />}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      {children}
    </div>
  )
}
