"use client"

import { useMutation } from "@tanstack/react-query"
import { MailWarningIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useCurrentUser } from "@/hooks/use-current-user"
import { authApi } from "@/lib/api/auth"

/** Until the email is verified, the API refuses publishing tasks, sending proposals and reports. Say so up front. */
export function VerifyEmailBanner() {
  const { data: user } = useCurrentUser()
  const resend = useMutation({
    mutationFn: authApi.resendVerification,
    onSuccess: () => toast.success(`We sent a new link to ${user?.email}.`),
  })

  if (!user || user.emailVerified) return null

  return (
    <div className="border-b bg-warning/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="flex items-center gap-2">
          <MailWarningIcon className="size-4 shrink-0" />
          <span>
            Verify your email to publish tasks and send proposals. Check <strong>{user.email}</strong> for the link.
          </span>
        </p>
        <Button size="sm" variant="outline" onClick={() => resend.mutate()} disabled={resend.isPending}>
          {resend.isPending && <Spinner />}
          Resend link
        </Button>
      </div>
    </div>
  )
}
