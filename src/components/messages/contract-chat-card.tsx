"use client"

import { useQuery } from "@tanstack/react-query"
import { MessageSquareIcon } from "lucide-react"
import Link from "next/link"

import { CountBadge } from "@/components/layout/count-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { proposalsApi } from "@/lib/api/proposals"
import { queryKeys } from "@/lib/api/query-keys"
import type { Contract } from "@/lib/api/types"
import { fullName } from "@/lib/format"

/** The proposal's conversation carries on into the contract; this links to it. */
export function ContractChatCard({ contract, otherIsWorker }: { contract: Contract; otherIsWorker: boolean }) {
  const { data: conversation } = useQuery({
    queryKey: queryKeys.conversations.forProposal(contract.proposalId),
    queryFn: () => proposalsApi.conversation(contract.proposalId),
  })
  const other = otherIsWorker ? contract.worker : contract.requester

  return (
    <Card>
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="flex items-center gap-2 font-medium">
            Conversation with {fullName(other)} <CountBadge count={conversation?.unreadCount} />
          </p>
          <p className="text-sm text-muted-foreground">
            {conversation && !conversation.isOpen
              ? "Read-only now that the deal is closed."
              : "Ask questions and share updates."}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={conversation ? `/messages/${conversation.id}` : "/messages"}>
            <MessageSquareIcon /> Open chat
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
