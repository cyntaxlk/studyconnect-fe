import type { LucideIcon } from "lucide-react"
import Link from "next/link"

import { IconTile } from "@/components/shared/icon-tile"
import { Skeleton } from "@/components/ui/skeleton"

export function StatCard({
  href,
  label,
  value,
  hint,
  icon,
}: {
  href: string
  label: string
  value: number | undefined
  hint: string
  icon: LucideIcon
}) {
  return (
    <Link
      href={href}
      className="flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs transition-all duration-200 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 motion-safe:hover:-translate-y-0.5"
    >
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        {value === undefined ? (
          <Skeleton className="mt-2 h-7 w-10" />
        ) : (
          <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        )}
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      </div>
      <IconTile icon={icon} className="size-9 [&_svg]:size-4" />
    </Link>
  )
}
