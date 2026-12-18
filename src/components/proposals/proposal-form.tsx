"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import type { ProposalFields } from "@/lib/api/types"
import { formatMoney } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { LIMITS, longText, moneySchema } from "@/lib/validation"

const schema = z.object({
  price: moneySchema,
  message: longText(LIMITS.proposalMessageMin, LIMITS.longTextMax, "Tell the requester why you're a good fit."),
})

type Values = z.infer<typeof schema>

/** The price and pitch of a proposal, for sending one or revising it. */
export function ProposalForm({
  currency,
  budget,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  currency: string
  budget: number
  initial?: ProposalFields
  submitLabel: string
  onSubmit: (fields: ProposalFields) => Promise<unknown>
  onCancel?: () => void
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      price: initial ? initial.price.toFixed(2) : budget.toFixed(2),
      message: initial?.message ?? "",
    },
  })
  const errors = form.formState.errors
  const messageLength = useWatch({ control: form.control, name: "message" }).length

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit({ price: Number(values.price), message: values.message.trim() })
    } catch (error) {
      handleFormError(error, form.setError, ["price", "message"])
    }
  })

  return (
    <form onSubmit={submit} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.price}>
          <FieldLabel htmlFor="price">Your price</FieldLabel>
          <InputGroup className="sm:max-w-56">
            <InputGroupInput id="price" inputMode="decimal" aria-invalid={!!errors.price} {...form.register("price")} />
            <InputGroupAddon align="inline-end">
              <InputGroupText>{currency}</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
          {errors.price ? (
            <FieldError errors={[errors.price]} />
          ) : (
            <FieldDescription>For the whole task. The budget is {formatMoney(budget, currency)}.</FieldDescription>
          )}
        </Field>
        <Field data-invalid={!!errors.message}>
          <FieldLabel htmlFor="message">Message</FieldLabel>
          <Textarea
            id="message"
            rows={6}
            placeholder="Why you, how you'd approach it, and anything you need from the requester."
            aria-invalid={!!errors.message}
            {...form.register("message")}
          />
          <div className="flex justify-between gap-2">
            {errors.message ? (
              <FieldError errors={[errors.message]} />
            ) : (
              <FieldDescription>At least {LIMITS.proposalMessageMin} characters.</FieldDescription>
            )}
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {messageLength}/{LIMITS.longTextMax}
            </span>
          </div>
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
