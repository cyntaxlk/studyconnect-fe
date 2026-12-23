import { format, formatDistanceToNowStrict, isPast } from "date-fns"

import type { UserSummary } from "@/lib/api/types"

const moneyFormatters = new Map<string, Intl.NumberFormat>()

/**
 * An amount in its currency, such as LKR 4,500.00, in rupees when no currency is given. Falls back to "1250.00 XYZ" for
 * a code the browser does not know.
 */
export function formatMoney(amount: number, currency = "LKR"): string {
  const code = currency.toUpperCase()
  let formatter = moneyFormatters.get(code)
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat(undefined, { style: "currency", currency: code })
    } catch {
      return `${amount.toFixed(2)} ${code}`
    }
    moneyFormatters.set(code, formatter)
  }
  return formatter.format(amount)
}

export function fullName(user: Pick<UserSummary, "firstName" | "lastName"> | null | undefined): string {
  if (!user) return "Unknown"
  return `${user.firstName} ${user.lastName}`.trim()
}

export function initials(user: Pick<UserSummary, "firstName" | "lastName"> | null | undefined): string {
  if (!user) return "?"
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase() || "?"
}

/** Dec 18, 2026 */
export function formatDate(iso: string): string {
  return format(new Date(iso), "MMM d, yyyy")
}

/** Dec 18, 2026, 3:45 PM */
export function formatDateTime(iso: string): string {
  return format(new Date(iso), "MMM d, yyyy, h:mm a")
}

/** 3:45 PM */
export function formatTime(iso: string): string {
  return format(new Date(iso), "h:mm a")
}

/** "5 minutes ago" or "in 3 days". */
export function formatRelative(iso: string): string {
  return formatDistanceToNowStrict(new Date(iso), { addSuffix: true })
}

/** "Due in 3 days" or "Overdue by 2 days", for a deadline. */
export function formatDue(iso: string): string {
  const date = new Date(iso)
  const distance = formatDistanceToNowStrict(date)
  return isPast(date) ? `Past due by ${distance}` : `Due in ${distance}`
}

export function isOverdue(iso: string): boolean {
  return isPast(new Date(iso))
}

/** 1.2 MB */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const units = ["KB", "MB", "GB"]
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unit]}`
}

/** An ISO time as the value of an <input type="datetime-local">, in the browser's time zone. */
export function toDateTimeLocalValue(iso: string): string {
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm")
}

/** The value of an <input type="datetime-local"> (local time) as an ISO time in UTC. */
export function fromDateTimeLocalValue(value: string): string {
  return new Date(value).toISOString()
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`
}
