import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** An icon on a brand-gradient tile: page titles, dashboard stats, landing-page features. */
export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl bg-brand-gradient text-white shadow-glow [&_svg]:size-5",
        className,
      )}
    >
      <Icon />
    </span>
  )
}
