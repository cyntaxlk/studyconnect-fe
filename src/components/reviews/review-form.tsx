"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { StarInput } from "@/components/shared/star-rating"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import type { ReviewFields } from "@/lib/api/types"
import { handleFormError } from "@/lib/forms"
import { LIMITS } from "@/lib/validation"

const schema = z.object({
  rating: z.number().int().min(1, "Pick a rating.").max(5),
  comment: z.string().max(LIMITS.reviewCommentMax, `Use at most ${LIMITS.reviewCommentMax} characters.`),
})

type Values = z.infer<typeof schema>

export function ReviewForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: ReviewFields
  submitLabel: string
  onSubmit: (fields: ReviewFields) => Promise<unknown>
  onCancel?: () => void
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { rating: initial?.rating ?? 0, comment: initial?.comment ?? "" },
  })
  const errors = form.formState.errors

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit({ rating: values.rating, comment: values.comment.trim() || null })
    } catch (error) {
      handleFormError(error, form.setError, ["rating", "comment"])
    }
  })

  return (
    <form onSubmit={submit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.rating}>
          <FieldLabel htmlFor="rating">Rating</FieldLabel>
          <Controller
            control={form.control}
            name="rating"
            render={({ field }) => <StarInput id="rating" value={field.value} onChange={field.onChange} />}
          />
          <FieldError errors={[errors.rating]} />
        </Field>
        <Field data-invalid={!!errors.comment}>
          <FieldLabel htmlFor="comment">Comment</FieldLabel>
          <Textarea
            id="comment"
            rows={4}
            placeholder="How did it go? Others will see this on their profile."
            aria-invalid={!!errors.comment}
            {...form.register("comment")}
          />
          {errors.comment ? (
            <FieldError errors={[errors.comment]} />
          ) : (
            <FieldDescription>Optional. Public.</FieldDescription>
          )}
        </Field>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} disabled={form.formState.isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Spinner />}
            {submitLabel}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
