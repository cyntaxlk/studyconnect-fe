"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useId, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { queryKeys } from "@/lib/api/query-keys"
import { reportsApi } from "@/lib/api/reports"
import { DISPUTE_ONLY_REASONS, REPORT_REASONS, type ReportReason, type ReportTargetType } from "@/lib/api/types"
import { reportReasonLabel } from "@/lib/labels"
import { LIMITS } from "@/lib/validation"

const schema = z.object({
  reason: z.enum(REPORT_REASONS, { message: "Choose a reason." }),
  details: z.string().max(LIMITS.reportDetailsMax, `Use at most ${LIMITS.reportDetailsMax} characters.`),
})

type Values = z.infer<typeof schema>

const disputeOnly: readonly ReportReason[] = DISPUTE_ONLY_REASONS
// A dispute can give any reason; the ones only a contract can have come first.
const CONTRACT_REASONS: readonly ReportReason[] = [
  ...DISPUTE_ONLY_REASONS,
  ...REPORT_REASONS.filter((r) => !disputeOnly.includes(r)),
]
const OTHER_REASONS = REPORT_REASONS.filter((r) => !disputeOnly.includes(r))

const titles: Record<ReportTargetType, string> = {
  Task: "Report this task",
  Review: "Report this review",
  Message: "Report this message",
  User: "Report this account",
  Contract: "Open a dispute",
}

/**
 * Reports something to the moderators, or disputes a running contract (`targetType: Contract`). The reporter is told
 * the outcome later, never the moderator's note.
 */
export function ReportDialog({
  targetType,
  targetId,
  trigger,
}: {
  targetType: ReportTargetType
  targetId: string
  trigger: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const queryClient = useQueryClient()
  useResetOnHide(() => setOpen(false))

  const dispute = targetType === "Contract"
  const reasons = dispute ? CONTRACT_REASONS : OTHER_REASONS

  const form = useForm<Values>({
    resolver: zodResolver(
      schema.refine((v) => !(dispute || v.reason === "Other") || v.details.trim().length > 0, {
        path: ["details"],
        message: "Say what happened.",
      }),
    ),
    defaultValues: { reason: undefined, details: "" },
  })
  const reason = useWatch({ control: form.control, name: "reason" })
  const detailsRequired = dispute || reason === "Other"

  const submit = useMutation({
    mutationFn: (values: Values) =>
      reportsApi.submit({ targetType, targetId, reason: values.reason, details: values.details.trim() || null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reports.all })
      toast.success(
        dispute ? "Dispute opened. A moderator will look into it." : "Report sent. Thanks for letting us know.",
      )
      setOpen(false)
      form.reset()
    },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (submit.isPending) return
        setOpen(next)
        if (!next) form.reset()
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={form.handleSubmit((values) => submit.mutate(values))} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{titles[targetType]}</DialogTitle>
            <DialogDescription>
              {dispute
                ? "A moderator reviews the contract and both sides' messages. The contract carries on meanwhile."
                : "Only moderators see reports. Nothing changes until one has looked at it."}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <FieldSet data-invalid={!!form.formState.errors.reason}>
              <FieldLegend variant="label">Reason</FieldLegend>
              <Controller
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} className="gap-2">
                    {reasons.map((r) => (
                      <Field key={r} orientation="horizontal">
                        <RadioGroupItem value={r} id={`${id}-${r}`} />
                        <FieldLabel htmlFor={`${id}-${r}`} className="font-normal">
                          {reportReasonLabel[r]}
                        </FieldLabel>
                      </Field>
                    ))}
                  </RadioGroup>
                )}
              />
              <FieldError errors={[form.formState.errors.reason]} />
            </FieldSet>
            <Field data-invalid={!!form.formState.errors.details}>
              <FieldLabel htmlFor={`${id}-details`}>Details{detailsRequired ? "" : " (optional)"}</FieldLabel>
              <Textarea
                id={`${id}-details`}
                rows={4}
                placeholder="What happened?"
                aria-invalid={!!form.formState.errors.details}
                {...form.register("details")}
              />
              {form.formState.errors.details ? (
                <FieldError errors={[form.formState.errors.details]} />
              ) : (
                <FieldDescription>Moderators read this; the other person does not.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={submit.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant={dispute ? "default" : "destructive"} disabled={submit.isPending}>
              {submit.isPending && <Spinner />}
              {dispute ? "Open dispute" : "Send report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
