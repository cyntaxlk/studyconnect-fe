"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useId, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { LIMITS, reasonSchema } from "@/lib/validation"

const schema = z.object({
  reference: z
    .string()
    .trim()
    .min(1, "Enter the reference.")
    .max(LIMITS.paymentReferenceMax, `Use at most ${LIMITS.paymentReferenceMax} characters.`),
  reason: reasonSchema,
})

type Values = z.infer<typeof schema>

/**
 * Records money an admin moved outside the app (a bank transfer, a refund in PayHere's portal): the reference the user
 * sees, and a reason for the admin log. Stays open until it succeeds.
 */
export function ReferenceDialog({
  trigger,
  title,
  description,
  referenceLabel,
  referenceHint,
  submitLabel,
  onSubmit,
}: {
  trigger: React.ReactNode
  title: string
  description: React.ReactNode
  referenceLabel: string
  referenceHint: string
  submitLabel: string
  onSubmit: (values: Values) => Promise<unknown>
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { reference: "", reason: "" } })
  useResetOnHide(() => setOpen(false))

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit({ reference: values.reference.trim(), reason: values.reason.trim() })
      setOpen(false)
      form.reset()
    } catch {
      // Shown by the mutation; keep what was typed.
    }
  })

  const errors = form.formState.errors
  const busy = form.formState.isSubmitting

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return
        setOpen(next)
        if (!next) form.reset()
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form noValidate onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <FieldGroup className="gap-4">
            <Field data-invalid={!!errors.reference}>
              <FieldLabel htmlFor={`${id}-reference`}>{referenceLabel}</FieldLabel>
              <Input id={`${id}-reference`} aria-invalid={!!errors.reference} {...form.register("reference")} />
              {errors.reference ? (
                <FieldError errors={[errors.reference]} />
              ) : (
                <FieldDescription>{referenceHint}</FieldDescription>
              )}
            </Field>
            <Field data-invalid={!!errors.reason}>
              <FieldLabel htmlFor={`${id}-reason`}>Reason</FieldLabel>
              <Textarea id={`${id}-reason`} rows={3} aria-invalid={!!errors.reason} {...form.register("reason")} />
              {errors.reason ? (
                <FieldError errors={[errors.reason]} />
              ) : (
                <FieldDescription>Goes in the admin log.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Spinner />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
