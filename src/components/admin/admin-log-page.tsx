"use client"

import { ScrollTextIcon } from "lucide-react"
import { ActionLog } from "@/components/admin/action-log"
import { PageHeader } from "@/components/shared/page-header"
import { useUrlState } from "@/hooks/use-url-state"

export function AdminLogPage() {
  const url = useUrlState()
  return (
    <div className="space-y-6">
      <PageHeader
        icon={ScrollTextIcon}
        title="Admin log"
        description="Every moderation action, newest first, with the reason given."
      />
      <ActionLog page={url.getPage()} onPageChange={url.setPage} emptyText="No admin has acted yet." />
    </div>
  )
}
