"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useId, useState } from "react"
import { useForm, useWatch } from "react-hook-form"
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
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"

/**
 * A dialog that asks for one piece of required text before acting: a cancellation reason, feedback on a delivery, an
 * admin's reason. Stays open until the action succeeds.
 */
export function TextDialog({
  trigger,
  title,
  description,
  label,
  hint,
  placeholder,
  maxLength,
  submitLabel,
  destructive,
  onSubmit,
}: {
  trigger: React.ReactNode
  title: string
  description?: React.ReactNode
  label: string
  hint?: string
  placeholder?: string
  maxLength: number
  submitLabel: string
  destructive?: boolean
  onSubmit: (text: string) => Promise<unknown>
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const schema = z.object({
    text: z.string().trim().min(1, "This is required.").max(maxLength, `Use at most ${maxLength} characters.`),
  })
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { text: "" } })
  useResetOnHide(() => setOpen(false))

  const submit = form.handleSubmit(async ({ text }) => {
    try {
      await onSubmit(text)
      setOpen(false)
      form.reset()
    } catch {
      // Shown by the mutation; keep what was typed.
    }
  })

  const error = form.formState.errors.text
  const length = useWatch({ control: form.control, name: "text" }).length

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (form.formState.isSubmitting) return
        setOpen(next)
        if (!next) form.reset()
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          <Field data-invalid={!!error}>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Textarea id={id} rows={4} placeholder={placeholder} aria-invalid={!!error} {...form.register("text")} />
            <div className="flex justify-between gap-2">
              {error ? <FieldError errors={[error]} /> : <FieldDescription>{hint}</FieldDescription>}
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                {length}/{maxLength}
              </span>
            </div>
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={form.formState.isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={destructive ? "destructive" : "default"}
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting && <Spinner />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
