"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useEffect, useEffectEvent, useRef, useState } from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { FieldSeparator } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { useResetOnHide } from "@/hooks/use-reset-on-hide"
import { authApi } from "@/lib/api/auth"
import { ApiError, errorMessage } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import { cn } from "@/lib/utils"

/**
 * The web app's OAuth client ID from Google Cloud: public, and inlined at build time. Without it the button is not
 * shown. The API must accept the same ID (`Google__ClientIds__0`).
 */
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? ""

export const googleSignInEnabled = CLIENT_ID !== ""

// ---------- Google Identity Services, the part this uses ----------

interface CredentialResponse {
  /** The ID token (a JWT) for the API to check. */
  credential: string
}

interface GoogleAccountsId {
  initialize(config: {
    client_id: string
    callback: (response: CredentialResponse) => void
    context?: "signin" | "signup" | "use"
  }): void
  renderButton(
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon"
      theme?: "outline" | "filled_blue" | "filled_black"
      size?: "large" | "medium" | "small"
      text?: "signin_with" | "signup_with" | "continue_with" | "signin"
      shape?: "rectangular" | "pill" | "circle" | "square"
      logo_alignment?: "left" | "center"
      width?: number
    },
  ): void
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } }
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client"

let loading: Promise<GoogleAccountsId> | null = null

/** Loads Google's script once per page; a failed load is tried again the next time a button mounts. */
function loadGoogleIdentity(): Promise<GoogleAccountsId> {
  loading ??= new Promise<GoogleAccountsId>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () => {
      const id = window.google?.accounts?.id
      if (id) resolve(id)
      else reject(new Error("Google's sign-in script loaded without its API."))
    }
    script.onerror = () => {
      script.remove()
      reject(new Error("Google's sign-in script did not load."))
    }
    document.head.appendChild(script)
  }).catch((error: unknown) => {
    loading = null
    throw error
  })
  return loading
}

// ---------- The button ----------

function failureMessage(error: unknown): string {
  // Google sign-in never takes over an account made with a password: the API refuses its address as sign-up does.
  if (error instanceof ApiError && error.status === 409) {
    return "An account with this email already exists. Sign in with its email and password instead."
  }
  return errorMessage(error)
}

/**
 * "Continue with Google", then a separator, for the top of the sign-in and sign-up forms. Google's button hands over an
 * ID token, which the session route trades for the API's own session. The first time, the API makes the account.
 * Renders nothing when no client ID is configured.
 */
export function GoogleSignIn(props: { next: string; context: "signin" | "signup" }) {
  if (!googleSignInEnabled) return null
  return <GoogleSignInButton {...props} />
}

function GoogleSignInButton({ next, context }: { next: string; context: "signin" | "signup" }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { resolvedTheme } = useTheme()
  const buttonRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")

  const signIn = useMutation({
    mutationFn: authApi.google,
    meta: { toastError: false },
    onSuccess: ({ user }) => {
      queryClient.setQueryData(queryKeys.me, user)
      router.replace(next)
      router.refresh()
    },
  })

  const onCredential = useEffectEvent((response: CredentialResponse) => signIn.mutate(response.credential))

  // The page stays mounted, hidden, after signing in: without this, the button would come back busy after signing out.
  useResetOnHide(() => signIn.reset())

  // Initialised again whenever this page shows: the sign-in and sign-up pages can both stay mounted, and Google keeps
  // one callback per page.
  useEffect(() => {
    let cancelled = false
    loadGoogleIdentity().then(
      (id) => {
        const parent = buttonRef.current
        if (cancelled || !parent) return
        id.initialize({ client_id: CLIENT_ID, callback: (response) => onCredential(response), context })
        parent.replaceChildren()
        id.renderButton(parent, {
          type: "standard",
          theme: resolvedTheme === "dark" ? "filled_black" : "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          logo_alignment: "center",
          // Google draws the button 200 to 400 px wide.
          width: Math.min(400, Math.max(200, parent.clientWidth)),
        })
        setStatus("ready")
      },
      () => {
        if (!cancelled) setStatus("failed")
      },
    )
    return () => {
      cancelled = true
    }
  }, [context, resolvedTheme])

  const busy = signIn.isPending || signIn.isSuccess

  return (
    <>
      {signIn.error && (
        <Alert variant="destructive">
          <AlertDescription>{failureMessage(signIn.error)}</AlertDescription>
        </Alert>
      )}
      {status === "failed" ? (
        <p className="text-center text-sm text-muted-foreground">
          Continue with Google could not load. Check your connection, or whether something blocks accounts.google.com.
        </p>
      ) : (
        <div className="relative h-10" aria-busy={busy}>
          {/* Google's button is an iframe with a light page. Next to the dark theme's `color-scheme: dark`, the browser
              would paint it on an opaque white box; a light scheme here keeps it transparent. */}
          <div
            ref={buttonRef}
            className={cn("flex h-10 justify-center scheme-light", busy && "pointer-events-none opacity-50")}
          />
          {status === "loading" && <Skeleton className="absolute inset-0" />}
          {busy && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Spinner />
              <span className="sr-only">Signing in with Google</span>
            </div>
          )}
        </div>
      )}
      <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">or</FieldSeparator>
    </>
  )
}
