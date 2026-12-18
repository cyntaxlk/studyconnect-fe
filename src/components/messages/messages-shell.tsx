"use client"

import { useParams } from "next/navigation"

import { ConversationList } from "@/components/messages/conversation-list"
import { cn } from "@/lib/utils"

/**
 * Inbox and conversation side by side on large screens. On smaller ones the inbox fills the page, and an open
 * conversation replaces it (with a way back).
 */
export function MessagesShell({ children }: { children: React.ReactNode }) {
  const { conversationId } = useParams<{ conversationId?: string }>()
  const open = !!conversationId

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100dvh-3.5rem)] border-y bg-card sm:mx-0 sm:-my-8 sm:h-[calc(100dvh-3.5rem-4rem)] sm:rounded-xl sm:border">
      <aside className={cn("w-full shrink-0 overflow-y-auto border-r lg:block lg:w-80", open && "hidden")}>
        <div className="border-b px-4 py-3">
          <h1 className="font-semibold">Messages</h1>
        </div>
        <ConversationList activeId={conversationId} />
      </aside>
      <section className={cn("min-w-0 flex-1", !open && "hidden lg:block")}>{children}</section>
    </div>
  )
}
