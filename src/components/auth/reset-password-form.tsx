"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { CircleCheckIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { AuthCard } from "@/components/auth/auth-card"
import { PasswordInput } from "@/components/auth/password-input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { authApi } from "@/lib/api/auth"
import { ApiError, errorMessage } from "@/lib/api/client"
import { passwordSchema } from "@/lib/validation"

const schema = z
  .object({ newPassword: passwordSchema, confirm: z.string() })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "The passwords do not match." })

type Values = z.infer<typeof schema>

export function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? ""
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { newPassword: "", confirm: "" } })
  const reset = useMutation({
    mutationFn: (values: Values) => authApi.resetPassword({ token, newPassword: values.newPassword }),
    meta: { toastError: false },
  })

  if (!token) {
    return (
      <AuthCard
        title="This link is incomplete"
        footer={
          <Link href="/forgot-password" className="font-medium text-foreground underline-offset-4 hover:underline">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">Open the link from the email again, or ask for a new one.</p>
      </AuthCard>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthCard title="Password changed">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <CircleCheckIcon className="size-10 text-success" />
          <p className="text-sm text-muted-foreground">
            Your new password is set and you were signed out everywhere. Sign in with the new password.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </AuthCard>
    )
  }

  const invalidLink =
    reset.error instanceof ApiError && reset.error.status === 400 && !reset.error.fieldErrors.newPassword
  const errors = form.formState.errors

  return (
    <AuthCard title="Choose a new password" description="This signs you out on every device.">
      <form onSubmit={form.handleSubmit((values) => reset.mutate(values))} noValidate>
        <FieldGroup>
          {reset.error && (
            <Alert variant="destructive">
              <AlertDescription>
                {invalidLink ? (
                  <>
                    This link has expired or was already used.{" "}
                    <Link href="/forgot-password" className="underline underline-offset-4">
                      Request a new one
                    </Link>
                    .
                  </>
                ) : (
                  errorMessage(reset.error)
                )}
              </AlertDescription>
            </Alert>
          )}
          <Field data-invalid={!!errors.newPassword}>
            <FieldLabel htmlFor="newPassword">New password</FieldLabel>
            <PasswordInput
              id="newPassword"
              autoComplete="new-password"
              autoFocus
              aria-invalid={!!errors.newPassword}
              {...form.register("newPassword")}
            />
            {errors.newPassword ? (
              <FieldError errors={[errors.newPassword]} />
            ) : (
              <FieldDescription>At least 8 characters, with a letter and a digit.</FieldDescription>
            )}
          </Field>
          <Field data-invalid={!!errors.confirm}>
            <FieldLabel htmlFor="confirm">Confirm new password</FieldLabel>
            <PasswordInput
              id="confirm"
              autoComplete="new-password"
              aria-invalid={!!errors.confirm}
              {...form.register("confirm")}
            />
            <FieldError errors={[errors.confirm]} />
          </Field>
          <Button type="submit" className="h-9 w-full" disabled={reset.isPending}>
            {reset.isPending && <Spinner />}
            Set new password
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
