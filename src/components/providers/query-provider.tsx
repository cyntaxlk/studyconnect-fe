"use client"

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import { useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import { toast } from "sonner"

import { ApiError, errorMessage, onSignedOut } from "@/lib/api/client"

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /** Set to false when the caller shows the error itself (forms do, under their fields). */
      toastError?: boolean
    }
  }
}

function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache(),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.toastError === false) return
        if (error instanceof ApiError && (error.status === 401 || error.isSuspended)) return
        toast.error(errorMessage(error))
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (failureCount, error) => {
          // A 4xx will answer the same again; only retry what may be passing (network, 5xx).
          if (error instanceof ApiError && error.status < 500) return false
          return failureCount < 2
        },
      },
    },
  })
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient)
  const router = useRouter()

  useEffect(() => {
    let handled = false
    onSignedOut((reason, message) => {
      if (handled) return
      handled = true
      queryClient.clear()
      const params = new URLSearchParams({ next: window.location.pathname + window.location.search })
      if (reason === "suspended") {
        params.set("reason", "suspended")
        if (message) toast.error(message, { duration: 10_000 })
      } else {
        params.set("reason", "expired")
      }
      // Clear the cookies (a suspended account still holds them), then land on sign-in with a way back.
      void fetch("/api/session/logout", { method: "POST", credentials: "same-origin" })
        .catch(() => undefined)
        .finally(() => {
          router.replace(`/login?${params.toString()}`)
          setTimeout(() => {
            handled = false
          }, 2000)
        })
    })
    return () => onSignedOut(null)
  }, [queryClient, router])

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </QueryClientProvider>
  )
}
