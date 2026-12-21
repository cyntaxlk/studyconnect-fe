"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { PasswordInput } from "@/components/auth/password-input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { authApi } from "@/lib/api/auth"
import { ApiError } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import { handleFormError } from "@/lib/forms"
import { passwordSchema } from "@/lib/validation"

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: passwordSchema,
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "The passwords do not match." })
  .refine((v) => v.newPassword !== v.currentPassword, {
    path: ["newPassword"],
    message: "The new password must differ from the current one.",
  })

type Values = z.infer<typeof schema>

export function PasswordForm({ signsInWithGoogle }: { signsInWithGoogle: boolean }) {
  const queryClient = useQueryClient()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirm: "" },
  })
  const change = useMutation({
    mutationFn: (values: Values) =>
      authApi.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
    meta: { toastError: false },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(queryKeys.me, user)
      form.reset()
      toast.success("Password changed. Your other sessions were signed out.")
    },
    onError: (error) => {
      // A wrong current password comes back as a plain 400, not a field error.
      if (error instanceof ApiError && error.status === 400 && Object.keys(error.fieldErrors).length === 0) {
        form.setError("currentPassword", { message: error.problem.detail || "The current password is wrong." })
        return
      }
      handleFormError(error, form.setError, ["currentPassword", "newPassword"])
    },
  })

  const errors = form.formState.errors

  return (
    <Card>
      <form onSubmit={form.handleSubmit((values) => change.mutate(values))} noValidate>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>
            Changing it signs you out on every other device.
            {signsInWithGoogle && " You can also sign in with Google."}
          </CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            <Field data-invalid={!!errors.currentPassword}>
              <FieldLabel htmlFor="currentPassword">Current password</FieldLabel>
              <PasswordInput
                id="currentPassword"
                autoComplete="current-password"
                aria-invalid={!!errors.currentPassword}
                {...form.register("currentPassword")}
              />
              <FieldError errors={[errors.currentPassword]} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.newPassword}>
                <FieldLabel htmlFor="newPassword">New password</FieldLabel>
                <PasswordInput
                  id="newPassword"
                  autoComplete="new-password"
                  aria-invalid={!!errors.newPassword}
                  {...form.register("newPassword")}
                />
                {errors.newPassword ? (
                  <FieldError errors={[errors.newPassword]} />
                ) : (
                  <FieldDescription>8+ characters, a letter and a digit.</FieldDescription>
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
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={change.isPending}>
            {change.isPending && <Spinner />}
            Change password
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
