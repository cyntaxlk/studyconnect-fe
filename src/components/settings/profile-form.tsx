"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { queryKeys } from "@/lib/api/query-keys"
import type { User } from "@/lib/api/types"
import { usersApi } from "@/lib/api/users"
import { handleFormError } from "@/lib/forms"
import { LIMITS, personNameSchema } from "@/lib/validation"

const schema = z.object({
  firstName: personNameSchema,
  lastName: personNameSchema,
  bio: z.string().max(LIMITS.bioMax, `Use at most ${LIMITS.bioMax} characters.`),
})

type Values = z.infer<typeof schema>

export function ProfileForm({ user }: { user: User }) {
  const queryClient = useQueryClient()
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: user.firstName, lastName: user.lastName, bio: user.bio ?? "" },
  })
  const save = useMutation({
    mutationFn: (values: Values) =>
      usersApi.updateMe({ firstName: values.firstName, lastName: values.lastName, bio: values.bio.trim() || null }),
    meta: { toastError: false },
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me, updated)
      queryClient.invalidateQueries({ queryKey: queryKeys.users.profile(updated.id) })
      form.reset({ firstName: updated.firstName, lastName: updated.lastName, bio: updated.bio ?? "" })
      toast.success("Profile saved.")
    },
    onError: (error) => handleFormError(error, form.setError, ["firstName", "lastName", "bio"]),
  })

  const errors = form.formState.errors
  const bioLength = useWatch({ control: form.control, name: "bio" }).length

  return (
    <Card>
      <form onSubmit={form.handleSubmit((values) => save.mutate(values))} noValidate>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your name and bio are public on your profile.</CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.firstName}>
                <FieldLabel htmlFor="firstName">First name</FieldLabel>
                <Input
                  id="firstName"
                  autoComplete="given-name"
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
            <Field data-invalid={!!errors.bio}>
              <FieldLabel htmlFor="bio">Bio</FieldLabel>
              <Textarea
                id="bio"
                rows={5}
                placeholder="What you study, what you're good at, how you like to work."
                aria-invalid={!!errors.bio}
                {...form.register("bio")}
              />
              <div className="flex justify-between gap-2">
                {errors.bio ? <FieldError errors={[errors.bio]} /> : <FieldDescription>Optional.</FieldDescription>}
                <span className="text-xs text-muted-foreground tabular-nums">
                  {bioLength}/{LIMITS.bioMax}
                </span>
              </div>
            </Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
            {save.isPending && <Spinner />}
            Save profile
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
