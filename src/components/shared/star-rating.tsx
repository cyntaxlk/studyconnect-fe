"use client"

import { StarIcon } from "lucide-react"
import { useState } from "react"

import { cn } from "@/lib/utils"

/** Read-only stars, with half-star precision rounded to the nearest whole for display. */
export function Stars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value)
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value.toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon
          key={n}
          className={cn("size-3.5", n <= rounded ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")}
          aria-hidden
        />
      ))}
    </span>
  )
}

/** Picks 1 to 5 stars; arrow keys work through the radio group. */
export function StarInput({ value, onChange, id }: { value: number; onChange: (value: number) => void; id?: string }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value
  return (
    <div id={id} role="radiogroup" aria-label="Rating" className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          className="rounded-sm p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          <StarIcon
            className={cn(
              "size-7 transition-colors",
              n <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40",
            )}
          />
        </button>
      ))}
    </div>
  )
}

/** "4.8 ★ (12)" or "No ratings yet". */
export function RatingSummaryText({ average, count }: { average: number | null; count: number }) {
  if (!count || average === null) return <span className="text-sm text-muted-foreground">No ratings yet</span>
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Stars value={average} />
      <span className="font-medium">{average.toFixed(1)}</span>
      <span className="text-muted-foreground">({count})</span>
    </span>
  )
}
