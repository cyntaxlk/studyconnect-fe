"use client"

import { FlagIcon } from "lucide-react"

import { ReportDialog } from "@/components/reports/report-dialog"
import { Button } from "@/components/ui/button"
import type { ReportTargetType } from "@/lib/api/types"

/** A quiet "Report" button that opens the report dialog. */
export function ReportButton({
  targetType,
  targetId,
  label = "Report",
}: {
  targetType: ReportTargetType
  targetId: string
  label?: string
}) {
  return (
    <ReportDialog
      targetType={targetType}
      targetId={targetId}
      trigger={
        <Button variant="ghost" size="sm" className="text-muted-foreground">
          <FlagIcon /> {label}
        </Button>
      }
    />
  )
}
