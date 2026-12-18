import { cn } from "@/lib/utils"

/** A small count on a nav item or icon; nothing when zero. */
export function CountBadge({ count, className }: { count: number | undefined; className?: string }) {
  if (!count) return null
  return (
    <span
      className={cn(
        "inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground tabular-nums",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  )
}
