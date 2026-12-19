"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CircleCheckIcon, CircleXIcon } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { authApi } from "@/lib/api/auth"
import { queryKeys } from "@/lib/api/query-keys"

/** Opened from the emailed link. Needs no sign-in, so it works on any device. */
export function VerifyEmail() {
  const token = useSearchParams().get("token") ?? ""
  const queryClient = useQueryClient()
  const verify = useMutation({
    mutationFn: authApi.verifyEmail,
    meta: { toastError: false },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  })
  const started = useRef(false)

  useEffect(() => {
    // The token is single use: send it once, even under Strict Mode's double effects.
    if (token && !started.current) {
      started.current = true
      verify.mutate(token)
    }
  }, [token, verify])

  if (!token || verify.isError) {
    return (
      <AuthCard title="This link did not work">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <CircleXIcon className="size-10 text-destructive" />
          <p className="text-sm text-muted-foreground">
            It may have expired (links last 24 hours) or already been used. Sign in and ask for a new one from the
            banner at the top of the page.
          </p>
          <Button asChild variant="outline" className="w-full">
            <Link href="/dashboard">Go to StudyConnect</Link>
          </Button>
        </div>
      </AuthCard>
    )
  }

  if (verify.isSuccess) {
    return (
      <AuthCard title="Email verified">
        <div className="flex flex-col items-center gap-4 py-2 text-center">
          <CircleCheckIcon className="size-10 text-success" />
          <p className="text-sm text-muted-foreground">You can now publish tasks and send proposals.</p>
          <Button asChild className="w-full">
            <Link href="/dashboard">Continue</Link>
          </Button>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard title="Verifying your email">
      <div className="flex justify-center py-6">
        <Spinner className="size-6" />
      </div>
    </AuthCard>
  )
}
