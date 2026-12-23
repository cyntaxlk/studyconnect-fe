"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CreditCardIcon, LockIcon } from "lucide-react"
import { useEffect, useId, useState } from "react"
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
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { ApiError } from "@/lib/api/client"
import { contractsApi } from "@/lib/api/contracts"
import { queryKeys } from "@/lib/api/query-keys"
import type { Checkout, Contract, StartCheckoutRequest } from "@/lib/api/types"
import { formatMoney } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { postToPayHere } from "@/lib/payhere"
import { LIMITS } from "@/lib/validation"

/** Mirrors the API's StartCheckoutCommandValidator. */
const schema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "Enter a phone number.")
    .regex(/^\+?[0-9][0-9 -]{6,18}[0-9]$/, "Enter a phone number, such as 0771234567."),
  address: z
    .string()
    .trim()
    .min(1, "Enter your address.")
    .max(LIMITS.checkoutAddressMax, `Use at most ${LIMITS.checkoutAddressMax} characters.`),
  city: z
    .string()
    .trim()
    .min(1, "Enter your city.")
    .max(LIMITS.checkoutPlaceMax, `Use at most ${LIMITS.checkoutPlaceMax} characters.`),
  country: z.string().trim().max(LIMITS.checkoutPlaceMax, `Use at most ${LIMITS.checkoutPlaceMax} characters.`),
})

type Values = z.infer<typeof schema>

const FIELDS = ["phone", "address", "city", "country"] as const

const DEFAULTS: Values = { phone: "", address: "", city: "", country: "Sri Lanka" }

function toRequest(values: Values): StartCheckoutRequest {
  return {
    phone: values.phone.trim(),
    address: values.address.trim(),
    city: values.city.trim(),
    // Left out, the API uses Sri Lanka; it refuses an empty one.
    ...(values.country.trim() ? { country: values.country.trim() } : {}),
  }
}

/**
 * The requester's Pay button. PayHere asks for a phone number and an address, which the API passes on without keeping,
 * so they are asked each time. Every checkout makes a new form: one is never reused. With a service fee the total is
 * first known from the checkout, so the requester confirms it before going to PayHere.
 */
export function CheckoutDialog({ contract }: { contract: Contract }) {
  const queryClient = useQueryClient()
  const id = useId()
  const [open, setOpen] = useState(false)
  /** A checkout with a service fee, waiting for the requester to confirm the total. */
  const [toConfirm, setToConfirm] = useState<Checkout | null>(null)
  const [redirecting, setRedirecting] = useState(false)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: DEFAULTS })

  const reset = () => {
    setToConfirm(null)
    setRedirecting(false)
    form.reset(DEFAULTS)
  }
  useResetOnHide(() => {
    setOpen(false)
    reset()
  })

  // Coming back from PayHere with the browser's Back button can restore this page as it was left: spinning.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setRedirecting(false)
    }
    window.addEventListener("pageshow", onPageShow)
    return () => window.removeEventListener("pageshow", onPageShow)
  }, [])

  const goToPayHere = (checkout: Checkout) => {
    setRedirecting(true)
    postToPayHere(checkout.form)
  }

  const checkout = useMutation({
    mutationFn: (values: Values) => contractsApi.checkout(contract.id, toRequest(values)),
    meta: { toastError: false },
    onSuccess: (result) => {
      if (result.payment.serviceFee > 0) setToConfirm(result)
      else goToPayHere(result)
    },
    onError: (error) => {
      handleFormError(error, form.setError, FIELDS)
      // Already paid, no longer payable, or ended: the contract changed, so show it as it is now.
      if (error instanceof ApiError && error.status === 409) {
        queryClient.invalidateQueries({ queryKey: queryKeys.contracts.detail(contract.id) })
        setOpen(false)
        reset()
      }
    },
  })

  const busy = checkout.isPending || redirecting
  const errors = form.formState.errors

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <CreditCardIcon /> Pay {formatMoney(contract.price, contract.currency)}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {toConfirm ? (
          <ConfirmTotal
            checkout={toConfirm}
            redirecting={redirecting}
            onBack={() => setToConfirm(null)}
            onPay={() => goToPayHere(toConfirm)}
          />
        ) : (
          <form noValidate onSubmit={form.handleSubmit((values) => checkout.mutate(values))} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Pay through PayHere</DialogTitle>
              <DialogDescription>
                PayHere asks for these details. StudyConnect passes them on and does not keep them. The worker starts
                once your payment is confirmed.
              </DialogDescription>
            </DialogHeader>
            <FieldGroup className="gap-4">
              <Field data-invalid={!!errors.phone}>
                <FieldLabel htmlFor={`${id}-phone`}>Phone number</FieldLabel>
                <Input
                  id={`${id}-phone`}
                  type="tel"
                  autoComplete="tel"
                  placeholder="0771234567"
                  aria-invalid={!!errors.phone}
                  {...form.register("phone")}
                />
                <FieldError errors={[errors.phone]} />
              </Field>
              <Field data-invalid={!!errors.address}>
                <FieldLabel htmlFor={`${id}-address`}>Address</FieldLabel>
                <Input
                  id={`${id}-address`}
                  autoComplete="street-address"
                  aria-invalid={!!errors.address}
                  {...form.register("address")}
                />
                <FieldError errors={[errors.address]} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field data-invalid={!!errors.city}>
                  <FieldLabel htmlFor={`${id}-city`}>City</FieldLabel>
                  <Input
                    id={`${id}-city`}
                    autoComplete="address-level2"
                    aria-invalid={!!errors.city}
                    {...form.register("city")}
                  />
                  <FieldError errors={[errors.city]} />
                </Field>
                <Field data-invalid={!!errors.country}>
                  <FieldLabel htmlFor={`${id}-country`}>Country</FieldLabel>
                  <Input
                    id={`${id}-country`}
                    autoComplete="country-name"
                    aria-invalid={!!errors.country}
                    {...form.register("country")}
                  />
                  <FieldError errors={[errors.country]} />
                </Field>
              </div>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={busy}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? <Spinner /> : <LockIcon />}
                {redirecting ? "Taking you to PayHere…" : "Continue to PayHere"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ConfirmTotal({
  checkout: { payment },
  redirecting,
  onBack,
  onPay,
}: {
  checkout: Checkout
  redirecting: boolean
  onBack: () => void
  onPay: () => void
}) {
  return (
    <div className="grid gap-4">
      <DialogHeader>
        <DialogTitle>Confirm the total</DialogTitle>
        <DialogDescription>
          A service fee is added to the price. You pay the total on PayHere&apos;s page.
        </DialogDescription>
      </DialogHeader>
      <dl className="space-y-2 rounded-lg border p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Price</dt>
          <dd className="tabular-nums">{formatMoney(payment.price, payment.currency)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Service fee ({payment.serviceFeePercent}%)</dt>
          <dd className="tabular-nums">{formatMoney(payment.serviceFee, payment.currency)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t pt-2 font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatMoney(payment.amount, payment.currency)}</dd>
        </div>
      </dl>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onBack} disabled={redirecting}>
          Back
        </Button>
        <Button type="button" onClick={onPay} disabled={redirecting}>
          {redirecting ? <Spinner /> : <LockIcon />}
          {redirecting ? "Taking you to PayHere…" : `Pay ${formatMoney(payment.amount, payment.currency)}`}
        </Button>
      </DialogFooter>
    </div>
  )
}
