"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { AuthCard } from "@/components/auth/auth-card"
import { GoogleSignIn } from "@/components/auth/google-sign-in"
import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { authApi } from "@/lib/api/auth"
import { queryKeys } from "@/lib/api/query-keys"
import { handleFormError } from "@/lib/forms"
import { emailSchema, passwordSchema, personNameSchema, safeNextPath } from "@/lib/validation"

const schema = z.object({
  firstName: personNameSchema,
  lastName: personNameSchema,
  email: emailSchema,
  password: passwordSchema,
})

type Values = z.infer<typeof schema>

export function RegisterForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const next = safeNextPath(searchParams.get("next"))

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: "", lastName: "", email: "", password: "" },
  })
  const register = useMutation({
    mutationFn: authApi.register,
    meta: { toastError: false },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(queryKeys.me, user)
      router.replace(next)
      router.refresh()
    },
    onError: (error) => handleFormError(error, form.setError, ["firstName", "lastName", "email", "password"]),
  })

  // Kept mounted but hidden after signing up: clear it, so it does not come back busy and filled in.
  useResetOnHide(() => {
    register.reset()
    form.reset()
  })

  const errors = form.formState.errors
  const busy = register.isPending || register.isSuccess

  return (
    <AuthCard
      title="Create your account"
      description="Post tasks and take on work with one account."
      footer={
        <span>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={form.handleSubmit((values) => register.mutate(values))} noValidate>
        <FieldGroup>
          <GoogleSignIn next={next} context="signup" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={!!errors.firstName}>
              <FieldLabel htmlFor="firstName">First name</FieldLabel>
              <Input
                id="firstName"
                autoComplete="given-name"
                autoFocus
                aria-invalid={!!errors.firstName}
                {...form.register("firstName")}
              />
              <FieldError errors={[errors.firstName]} />
            </Field>
            <Field data-invalid={!!errors.lastName}>
              <FieldLabel htmlFor="lastName">Last name</FieldLabel>
              <Input
                id="lastName"
                autoComplete="family-name"
                aria-invalid={!!errors.lastName}
                {...form.register("lastName")}
              />
              <FieldError errors={[errors.lastName]} />
            </Field>
          </div>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...form.register("email")}
            />
            <FieldError errors={[errors.email]} />
          </Field>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              aria-invalid={!!errors.password}
              {...form.register("password")}
            />
            {errors.password ? (
              <FieldError errors={[errors.password]} />
            ) : (
              <FieldDescription>At least 8 characters, with a letter and a digit.</FieldDescription>
            )}
          </Field>
          <Button type="submit" className="h-9 w-full" disabled={busy}>
            {busy && <Spinner />}
            Create account
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            We&apos;ll email you a link to verify your address.
          </p>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
