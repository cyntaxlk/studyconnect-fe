"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { BadgeCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { authApi } from "@/lib/api/auth"
import { queryKeys } from "@/lib/api/query-keys"
import type { User } from "@/lib/api/types"
import { usersApi } from "@/lib/api/users"

export function EmailSettings({ user }: { user: User }) {
  const queryClient = useQueryClient()
  const toggle = useMutation({
    mutationFn: (emailNotifications: boolean) =>
      usersApi.updateMe({ firstName: user.firstName, lastName: user.lastName, bio: user.bio, emailNotifications }),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKeys.me, updated)
      toast.success(updated.emailNotifications ? "Notification emails are on." : "Notification emails are off.")
    },
  })
  const resend = useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => toast.success(`We sent a new link to ${user.email}.`),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Email</CardTitle>
        <CardDescription>Your sign-in address, and what we send to it.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.email}</p>
            <p className="text-xs text-muted-foreground">Email addresses cannot be changed yet.</p>
          </div>
          {user.emailVerified ? (
            <StatusBadge tone="success">
              <BadgeCheckIcon className="size-3" /> Verified
            </StatusBadge>
          ) : (
            <Button size="sm" variant="outline" onClick={() => resend.mutate()} disabled={resend.isPending}>
              {resend.isPending && <Spinner />}
              Resend verification link
            </Button>
          )}
        </div>
        <Separator />
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="emailNotifications">Email me about unread notifications</FieldLabel>
            <FieldDescription>
              New proposals, accepted proposals, deliveries and requested changes, grouped into one email every few
              minutes. Only sent to a verified address.
            </FieldDescription>
          </FieldContent>
          <Switch
            id="emailNotifications"
            checked={toggle.isPending ? toggle.variables : user.emailNotifications}
            disabled={toggle.isPending}
            onCheckedChange={(checked) => toggle.mutate(checked)}
          />
        </Field>
      </CardContent>
    </Card>
  )
}
