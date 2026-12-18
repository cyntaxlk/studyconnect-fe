import { MessagesSquareIcon } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Messages" }

export default function MessagesPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-muted-foreground">
      <MessagesSquareIcon className="size-8" />
      <p className="text-sm">Choose a conversation</p>
    </div>
  )
}
