import type { LucideIcon } from "lucide-react"

import { IconTile } from "@/components/shared/icon-tile"
import { cn } from "@/lib/utils"

export function PageHeader({
  title,
  description,
  icon,
  actions,
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  /** Shown on a gradient tile beside the title. */
  icon?: LucideIcon
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && <IconTile icon={icon} className="hidden sm:grid" />}
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl font-semibold text-balance">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
