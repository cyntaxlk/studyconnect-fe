"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { MailCheckIcon } from "lucide-react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { AuthCard } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { authApi } from "@/lib/api/auth"
import { handleFormError } from "@/lib/forms"
import { emailSchema } from "@/lib/validation"

const schema = z.object({ email: emailSchema })
type Values = z.infer<typeof schema>

export function ForgotPasswordForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } })
  const request = useMutation({
    mutationFn: (values: Values) => authApi.forgotPassword(values.email),
    meta: { toastError: false },
    onError: (error) => handleFormError(error, form.setError, ["email"]),
  })

  // Kept mounted but hidden: start over next time rather than showing the last "Check your email".
  useResetOnHide(() => {
    request.reset()
    form.reset()
  })

  const footer = (
    <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
      Back to sign in
    </Link>
  )

  // The API answers the same whether or not the address has an account; so does this page.
  if (request.isSuccess) {
    return (
      <AuthCard title="Check your email" footer={footer}>
        <div className="flex flex-col items-center gap-3 py-2 text-center">
          <MailCheckIcon className="size-10 text-primary" />
          <p className="text-sm text-muted-foreground">
            If an account uses <strong className="text-foreground">{form.getValues("email")}</strong>, a link to reset
            its password is on its way. The link works for one hour.
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      footer={footer}
    >
      <form onSubmit={form.handleSubmit((values) => request.mutate(values))} noValidate>
        <FieldGroup>
          <Field data-invalid={!!form.formState.errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              aria-invalid={!!form.formState.errors.email}
              {...form.register("email")}
            />
            <FieldError errors={[form.formState.errors.email]} />
          </Field>
          <Button type="submit" className="h-9 w-full" disabled={request.isPending}>
            {request.isPending && <Spinner />}
            Send reset link
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
