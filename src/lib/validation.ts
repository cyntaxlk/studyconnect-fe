import { z } from "zod"

/**
 * Form rules mirroring the API's validators (StudyConnect.Application/Validation and each request's validator), so most
 * mistakes are caught before a round trip. The API stays the authority: its 400s are mapped back onto the fields.
 */

export const LIMITS = {
  nameMax: 100,
  emailMax: 256,
  passwordMin: 8,
  passwordMax: 128,
  bioMax: 2000,
  maxAmount: 1_000_000,
  longTextMax: 5000,
  reasonMax: 1000,
  reviewCommentMax: 2000,
  reportDetailsMax: 2000,
  taskTitleMin: 10,
  taskTitleMax: 150,
  taskDescriptionMin: 30,
  taskDescriptionMax: 5000,
  proposalMessageMin: 20,
  fileMaxBytes: 25 * 1024 * 1024,
  filesPerDelivery: 10,
  filesPerTask: 5,
} as const

export const BLOCKED_EXTENSIONS = new Set([
  ".exe",
  ".com",
  ".scr",
  ".pif",
  ".cpl",
  ".msi",
  ".msix",
  ".msixbundle",
  ".msp",
  ".appx",
  ".appxbundle",
  ".lnk",
  ".reg",
  ".hta",
  ".bat",
  ".cmd",
  ".ps1",
  ".psm1",
  ".vbs",
  ".vbe",
  ".jse",
  ".wsf",
  ".wsh",
  ".apk",
  ".app",
  ".dmg",
  ".pkg",
  ".deb",
  ".rpm",
  ".jar",
])

export function isBlockedFileName(name: string): boolean {
  const dot = name.lastIndexOf(".")
  return dot >= 0 && BLOCKED_EXTENSIONS.has(name.slice(dot).toLowerCase().trimEnd())
}

/**
 * Why the API would refuse this file before it is uploaded, or undefined. `use` ends the sentence "Programs and scripts
 * cannot be …", such as "delivered".
 */
export function fileProblem(file: { name: string; size: number }, use: string): string | undefined {
  if (file.size === 0) return "The file is empty."
  if (file.size > LIMITS.fileMaxBytes) return `Larger than ${LIMITS.fileMaxBytes / (1024 * 1024)} MB.`
  if (isBlockedFileName(file.name)) return `Programs and scripts cannot be ${use}.`
  return undefined
}

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(LIMITS.emailMax)
  .pipe(z.email("Enter a valid email address."))

export const passwordSchema = z
  .string()
  .min(LIMITS.passwordMin, `Use at least ${LIMITS.passwordMin} characters.`)
  .max(LIMITS.passwordMax, `Use at most ${LIMITS.passwordMax} characters.`)
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), "Include at least one letter and one digit.")

export const personNameSchema = z
  .string()
  .trim()
  .min(1, "Required.")
  .max(LIMITS.nameMax, `Use at most ${LIMITS.nameMax} characters.`)

/** A money amount typed into a text field: positive, two decimals at most, within the API's limit. */
export const moneySchema = z
  .string()
  .trim()
  .min(1, "Enter an amount.")
  .refine((value) => /^\d+(\.\d{1,2})?$/.test(value), "Use a number with at most two decimals.")
  .refine((value) => Number(value) > 0, "Must be more than zero.")
  .refine((value) => Number(value) <= LIMITS.maxAmount, `Must be at most ${LIMITS.maxAmount.toLocaleString()}.`)

export const reasonSchema = z
  .string()
  .trim()
  .min(1, "Give a reason.")
  .max(LIMITS.reasonMax, `Use at most ${LIMITS.reasonMax} characters.`)

export function longText(min: number, max: number, emptyMessage = "Required.") {
  return z
    .string()
    .trim()
    .min(1, emptyMessage)
    .min(min, `Use at least ${min} characters.`)
    .max(max, `Use at most ${max} characters.`)
}

/** The `next` a sign-in may send the user to: a path on this site only. */
export function safeNextPath(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback
  return next
}
