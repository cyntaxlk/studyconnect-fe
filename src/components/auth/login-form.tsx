"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { AuthCard } from "@/components/auth/auth-card"
import { GoogleSignIn, googleSignInEnabled } from "@/components/auth/google-sign-in"
import { PasswordInput } from "@/components/auth/password-input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { authApi } from "@/lib/api/auth"
import { ApiError, errorMessage } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import { safeNextPath } from "@/lib/validation"

const schema = z.object({
  email: z.string().trim().min(1, "Enter your email address."),
  password: z.string().min(1, "Enter your password."),
})

type Values = z.infer<typeof schema>

export function LoginForm() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const next = safeNextPath(searchParams.get("next"))
  const reason = searchParams.get("reason")

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "", password: "" } })
  const login = useMutation({
    mutationFn: authApi.login,
    meta: { toastError: false },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(queryKeys.me, user)
      router.replace(next)
      router.refresh()
    },
  })

  // The page stays mounted, hidden, after signing in. Clear it then: otherwise, after signing out, the form comes back
  // still "signing in" (button disabled) and with the password filled in.
  useResetOnHide(() => {
    login.reset()
    form.reset()
  })

  const failure = login.error
    ? login.error instanceof ApiError && login.error.status === 401
      ? googleSignInEnabled
        ? "The email or password is wrong. If you signed up with Google, continue with Google instead."
        : "The email or password is wrong."
      : errorMessage(login.error)
    : null

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to your StudyConnect account."
      footer={
        <span>
          New here?{" "}
          <Link
            href={`/register${next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={form.handleSubmit((values) => login.mutate(values))} noValidate>
        <FieldGroup>
          {reason === "expired" && !failure && (
            <Alert>
              <AlertDescription>Your session ended. Sign in again to continue.</AlertDescription>
            </Alert>
          )}
          {reason === "suspended" && !failure && (
            <Alert variant="destructive">
              <AlertDescription>
                This account is suspended. Contact support if you think this is a mistake.
              </AlertDescription>
            </Alert>
          )}
          <GoogleSignIn next={next} context="signin" />
          {failure && (
            <Alert variant="destructive">
              <AlertDescription>{failure}</AlertDescription>
            </Alert>
          )}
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
          <Field data-invalid={!!form.formState.errors.password}>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              aria-invalid={!!form.formState.errors.password}
              {...form.register("password")}
            />
            <FieldError errors={[form.formState.errors.password]} />
          </Field>
          <Button type="submit" className="h-9 w-full" disabled={login.isPending || login.isSuccess}>
            {(login.isPending || login.isSuccess) && <Spinner />}
            Sign in
          </Button>
        </FieldGroup>
      </form>
    </AuthCard>
  )
}
