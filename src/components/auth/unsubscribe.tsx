"use client"

import { useMutation } from "@tanstack/react-query"
import { BellOffIcon, CircleXIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"

import { AuthCard } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { notificationsApi } from "@/lib/api/notifications"

/**
 * Opened from a notification email. It asks for a click rather than unsubscribing on load, so link checkers that open
 * the page unsubscribe no one.
 */
export function Unsubscribe() {
  const token = useSearchParams().get("token") ?? ""
  const unsubscribe = useMutation({ mutationFn: notificationsApi.unsubscribe, meta: { toastError: false } })

  if (!token || unsubscribe.isError) {
    return (
      <AuthCard title="This link did not work">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <CircleXIcon className="size-10 text-destructive" />
          <p className="text-sm text-muted-foreground">
            You can turn notification emails off in your settings instead.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/settings">Open settings</Link>
          </Button>
        </div>
      </AuthCard>
    )
  }

  if (unsubscribe.isSuccess) {
    return (
      <AuthCard title="You're unsubscribed">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <BellOffIcon className="size-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            We won&apos;t email you about notifications anymore. You&apos;ll still see them in the app, and you can turn
            emails back on in your settings.
          </p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Stop notification emails?"
      description="We email you about unread notifications, such as new proposals and deliveries."
    >
      <Button className="h-9 w-full" onClick={() => unsubscribe.mutate(token)} disabled={unsubscribe.isPending}>
        {unsubscribe.isPending && <Spinner />}
        Unsubscribe
      </Button>
    </AuthCard>
  )
}
