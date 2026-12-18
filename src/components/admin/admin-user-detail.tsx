"use client"

import { useQuery } from "@tanstack/react-query"
import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react"
import Link from "next/link"

import { ActionLog } from "@/components/admin/action-log"
import { UserModerationButton } from "@/components/admin/admin-buttons"
import { ErrorState, PageSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import { formatDateTime, fullName } from "@/lib/format"

export function AdminUserDetail({ userId }: { userId: string }) {
  const {
    data: user,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: queryKeys.admin.user(userId),
    queryFn: () => adminApi.user(userId),
  })

  if (isPending) return <PageSkeleton />
  if (error) return <ErrorState error={error} onRetry={refetch} />

  const facts: [string, React.ReactNode][] = [
    ["Email", user.email],
    ["Email verified", user.emailVerified ? "Yes" : "No"],
    ["Joined", formatDateTime(user.createdAt)],
    ["Last signed in", user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Never"],
    ["Tasks posted", user.tasksPosted],
    ["Contracts", user.contracts],
    ["Email notifications", user.emailNotifications ? "On" : "Off"],
  ]

  return (
    <div className="space-y-6">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Users
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar user={user} className="size-12" />
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold">{fullName(user)}</h1>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {user.role === "Admin" && <StatusBadge tone="info">Admin</StatusBadge>}
              {user.suspendedAt && <StatusBadge tone="danger">Suspended</StatusBadge>}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/users/${user.id}`}>
              <ExternalLinkIcon /> Public profile
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin?target=User`}>Reports on accounts</Link>
          </Button>
          {user.role !== "Admin" && <UserModerationButton userId={user.id} suspended={!!user.suspendedAt} />}
        </div>
      </div>

      {user.suspendedAt && (
        <Alert variant="destructive">
          <AlertTitle>Suspended {formatDateTime(user.suspendedAt)}</AlertTitle>
          {user.suspensionReason && <AlertDescription>{user.suspensionReason}</AlertDescription>}
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 truncate text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {user.bio && <p className="mt-4 border-t pt-4 text-sm break-words whitespace-pre-wrap">{user.bio}</p>}
          </CardContent>
        </Card>
        <section className="min-w-0 space-y-3">
          <h2 className="text-lg font-semibold">What admins did</h2>
          <ActionLog filter={{ userId: user.id }} pageSize={10} emptyText="No admin has acted on this account." />
        </section>
      </div>
    </div>
  )
}
