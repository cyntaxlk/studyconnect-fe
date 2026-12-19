import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { toast } from "sonner"

import { ApiError, errorMessage } from "@/lib/api/client"

/**
 * Shows an API error on a form: validation messages go under the fields they name, anything else becomes a toast.
 * `fields` maps the API's camelCase property paths to the form's own field names where they differ.
 */
export function handleFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: Partial<Record<string, Path<T>>> | readonly Path<T>[],
) {
  if (error instanceof ApiError && error.status === 400) {
    const map: Partial<Record<string, Path<T>>> = Array.isArray(fields)
      ? Object.fromEntries((fields as readonly Path<T>[]).map((field) => [field, field]))
      : (fields as Partial<Record<string, Path<T>>>)

    let shown = false
    for (const [key, messages] of Object.entries(error.fieldErrors)) {
      const field = map[key] ?? map[key.charAt(0).toLowerCase() + key.slice(1)]
      if (field && messages.length > 0) {
        setError(field, { type: "server", message: messages[0] })
        shown = true
      }
    }
    if (shown) return
  }
  toast.error(errorMessage(error))
}
