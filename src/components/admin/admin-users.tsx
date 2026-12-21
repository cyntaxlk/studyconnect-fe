"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { SearchIcon, UsersIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import { Pager } from "@/components/shared/pager"
import { PageHeader } from "@/components/shared/page-header"
import { EmptyState, ErrorState, ListSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status-badge"
import { UserAvatar } from "@/components/shared/user-avatar"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useUrlState } from "@/hooks/use-url-state"
import { adminApi } from "@/lib/api/admin"
import { queryKeys } from "@/lib/api/query-keys"
import type { AdminUserListItem } from "@/lib/api/types"
import { formatDate, formatRelative, fullName } from "@/lib/format"

/** Accounts, newest first: search by email or name, and filter by suspension. */
export function AdminUsers() {
  const url = useUrlState()
  const search = url.get("q") ?? ""
  const filterParam = url.get("filter")
  const filter = filterParam === "suspended" || filterParam === "active" ? filterParam : "all"
  const [searchText, setSearchText] = useState(search)

  useEffect(() => {
    if (searchText.trim() === search) return
    const timer = setTimeout(() => url.set({ q: searchText.trim() }), 350)
    return () => clearTimeout(timer)
  }, [searchText, search, url])

  const params = {
    search: search || undefined,
    suspended: filter === "all" ? undefined : filter === "suspended",
    pageNumber: url.getPage(),
    pageSize: 20,
  }
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: queryKeys.admin.users(params),
    queryFn: () => adminApi.users(params),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="space-y-6">
      <PageHeader icon={UsersIcon} title="Users" description="Every account, newest first." />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="sm:flex-1">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search by name or email"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            aria-label="Search accounts"
          />
          {searchText && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => setSearchText("")}>
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        <Tabs value={filter} onValueChange={(value) => url.set({ filter: value === "all" ? null : value })}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="suspended">Suspended</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {isPending ? (
        <ListSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : data.records.length === 0 ? (
        <EmptyState icon={<UsersIcon />} title="No accounts" description="No account matches this search." />
      ) : (
        <>
          <ul className="divide-y rounded-xl border bg-card" aria-busy={isFetching}>
            {data.records.map((user) => (
              <li key={user.id}>
                <UserRow user={user} />
              </li>
            ))}
          </ul>
          <Pager page={data} onPageChange={url.setPage} isFetching={isFetching} />
        </>
      )}
    </div>
  )
}

function UserRow({ user }: { user: AdminUserListItem }) {
  return (
    <Link
      href={`/admin/users/${user.id}`}
      className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
    >
      <UserAvatar user={user} className="size-9" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{fullName(user)}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <div className="hidden shrink-0 text-right text-xs text-muted-foreground sm:block">
        <p>Joined {formatDate(user.createdAt)}</p>
        <p>{user.lastLoginAt ? `Last seen ${formatRelative(user.lastLoginAt)}` : "Never signed in"}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        {user.suspendedAt && <StatusBadge tone="danger">Suspended</StatusBadge>}
        {user.role === "Admin" && <StatusBadge tone="info">Admin</StatusBadge>}
        {!user.emailVerified && <StatusBadge tone="warning">Unverified</StatusBadge>}
      </div>
    </Link>
  )
}
