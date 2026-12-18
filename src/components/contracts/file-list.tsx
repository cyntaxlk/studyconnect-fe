"use client"

import { useMutation } from "@tanstack/react-query"
import { DownloadIcon, FileIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { contractsApi } from "@/lib/api/contracts"
import type { DeliveryFile } from "@/lib/api/types"
import { formatBytes } from "@/lib/format"

/** Files of a delivery, each with a download that asks the API for a short-lived link. */
export function DeliveryFileList({ contractId, files }: { contractId: string; files: DeliveryFile[] }) {
  if (files.length === 0) return null
  return (
    <ul className="divide-y rounded-lg border">
      {files.map((file) => (
        <li key={file.id} className="flex items-center gap-3 px-3 py-2">
          <FileIcon className="size-4 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm">{file.fileName}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
          </div>
          <DownloadButton contractId={contractId} file={file} />
        </li>
      ))}
    </ul>
  )
}

function DownloadButton({ contractId, file }: { contractId: string; file: DeliveryFile }) {
  const download = useMutation({
    mutationFn: () => contractsApi.downloadFile(contractId, file.id),
    onSuccess: ({ url }) => {
      // The link answers with Content-Disposition: attachment, so the page stays where it is.
      window.location.assign(url)
    },
  })

  if (!file.available) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="text-xs text-muted-foreground">Expired</span>
        </TooltipTrigger>
        <TooltipContent>Delivered files are kept for 180 days after the contract ends.</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Download ${file.fileName}`}
      onClick={() => download.mutate()}
      disabled={download.isPending}
    >
      {download.isPending ? <Spinner /> : <DownloadIcon />}
    </Button>
  )
}
