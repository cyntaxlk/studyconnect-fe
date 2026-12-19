import { cn } from "@/lib/utils"
import type { Tone } from "@/lib/labels"

const toneClasses: Record<Tone, string> = {
  neutral: "border-border bg-secondary text-secondary-foreground",
  info: "border-info/25 bg-info/10 text-info",
  success: "border-success/25 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]",
  danger: "border-destructive/25 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
}

const dotClasses: Record<Tone, string> = {
  neutral: "bg-foreground/40",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-destructive",
  muted: "bg-muted-foreground/50",
}

/** A small pill with a coloured dot: the one way statuses are shown across the app. */
export function StatusBadge({
  tone,
  children,
  className,
}: {
  tone: Tone
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", dotClasses[tone])} aria-hidden />
      {children}
    </span>
  )
}
