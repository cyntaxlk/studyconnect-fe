import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"

export function StatCard({
  href,
  label,
  value,
  hint,
}: {
  href: string
  label: string
  value: number | undefined
  hint: string
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20 hover:bg-muted/30"
    >
      <p className="text-sm text-muted-foreground">{label}</p>
      {value === undefined ? (
        <Skeleton className="mt-2 h-7 w-10" />
      ) : (
        <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      )}
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </Link>
  )
}
