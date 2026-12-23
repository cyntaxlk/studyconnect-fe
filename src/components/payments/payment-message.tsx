import type { LucideIcon } from "lucide-react"

import { IconTile } from "@/components/shared/icon-tile"
import { Card, CardContent } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"

/** A centred card with one message, for the pages PayHere sends the requester back to. */
export function PaymentMessage({
  icon,
  title,
  body,
  action,
  busy,
}: {
  icon: LucideIcon
  title: string
  body: string
  action?: React.ReactNode
  busy?: boolean
}) {
  return (
    <Card className="mx-auto max-w-lg motion-safe:animate-fade-up">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center" aria-live="polite">
        <IconTile icon={icon} />
        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-balance">{title}</h1>
          <p className="text-sm text-pretty text-muted-foreground">{body}</p>
        </div>
        {busy && <Spinner className="size-5 text-muted-foreground" />}
        {action}
      </CardContent>
    </Card>
  )
}
