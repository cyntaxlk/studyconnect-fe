import type { Metadata } from "next"
import { Suspense, use } from "react"

import { MessageThread } from "@/components/messages/message-thread"

export const metadata: Metadata = { title: "Conversation" }

function ThreadRoute({ params }: { params: PageProps<"/messages/[conversationId]">["params"] }) {
  const { conversationId } = use(params)
  return <MessageThread conversationId={conversationId} />
}

export default function ConversationPage({ params }: PageProps<"/messages/[conversationId]">) {
  return (
    <Suspense fallback={null}>
      <ThreadRoute params={params} />
    </Suspense>
  )
}
