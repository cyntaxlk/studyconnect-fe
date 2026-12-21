"use client"

import { useMutation } from "@tanstack/react-query"
import { MailCheckIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { authApi } from "@/lib/api/auth"

/**
 * For an account made with Google, which has no password to change: the API adds one through Forgot password, so this
 * mails the user a reset link.
 */
export function AddPasswordCard({ email }: { email: string }) {
  const send = useMutation({
    mutationFn: () => authApi.forgotPassword(email),
    onSuccess: () => toast.success(`We emailed a link to ${email}. It works for one hour.`),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Password</CardTitle>
        <CardDescription>
          You sign in with Google. To sign in with your email and a password as well, we&apos;ll email you a link to set
          one. Setting it signs you out on every device.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end">
        {send.isSuccess ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <MailCheckIcon className="size-4 text-primary" />
            Check your inbox for the link.
          </p>
        ) : (
          <Button variant="outline" onClick={() => send.mutate()} disabled={send.isPending}>
            {send.isPending && <Spinner />}
            Email me a link
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
