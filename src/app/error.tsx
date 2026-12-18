"use client"

import { Button } from "@/components/ui/button"

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-sm text-muted-foreground">An unexpected error stopped this page from loading.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </div>
  )
}
