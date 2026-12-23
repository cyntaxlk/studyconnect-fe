"use client"

import { useMutation } from "@tanstack/react-query"
import { DownloadIcon, FileIcon, UploadIcon } from "lucide-react"
import { useRef, useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ApiError, errorMessage } from "@/lib/api/client"
import type { FileDownload, Guid } from "@/lib/api/types"
import { formatBytes } from "@/lib/format"
import { cn } from "@/lib/utils"

/** What a delivery file and a task file have in common. */
export interface StoredFile {
  id: Guid
  fileName: string
  size: number
  available: boolean
}

export function FileRows({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y rounded-lg border">{children}</ul>
}

/** One file: its name, a line under it (size, progress or an error) and an action on the right. */
export function FileRow({
  name,
  children,
  action,
}: {
  name: string
  children: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <li className="flex items-center gap-3 px-3 py-2">
      <FileIcon className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{name}</p>
        {children}
      </div>
      {action}
    </li>
  )
}

export function FileSize({ bytes }: { bytes: number }) {
  return <p className="text-xs text-muted-foreground">{formatBytes(bytes)}</p>
}

export function FileProblem({ children }: { children: React.ReactNode }) {
  return <p className="text-xs text-destructive">{children}</p>
}

/** `value` is 0 to 100. */
export function UploadProgress({ value, label }: { value: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className="mt-1 h-1 overflow-hidden rounded-full bg-muted"
    >
      <div className="h-full bg-primary transition-all" style={{ width: `${value}%` }} />
    </div>
  )
}

/** A button that opens the file chooser and takes files dropped on it. `children` is the line of limits under it. */
export function FileDropZone({
  onFiles,
  disabled = false,
  children,
}: {
  onFiles: (files: File[]) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          if (disabled) return
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          if (!disabled && e.dataTransfer.files.length > 0) onFiles(Array.from(e.dataTransfer.files))
        }}
        className={cn(
          "flex w-full flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground transition-colors hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-60",
          dragging && "border-primary bg-primary/5",
        )}
      >
        <UploadIcon className="size-5" />
        <span>
          <span className="font-medium text-foreground">Choose files</span> or drop them here
        </span>
        <span className="text-xs">{children}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) onFiles(Array.from(e.target.files))
          e.target.value = ""
        }}
      />
    </>
  )
}

/**
 * Stored files, each with a download that asks the API for a short-lived link. `expiredHint` says why a file whose
 * content was deleted can no longer be downloaded. `onStale` runs when the API no longer has a file (404), so the
 * caller can load the list again.
 */
export function FileDownloadList({
  files,
  download,
  expiredHint,
  onStale,
}: {
  files: StoredFile[]
  download: (fileId: Guid) => Promise<FileDownload>
  expiredHint: string
  onStale?: () => void
}) {
  if (files.length === 0) return null
  return (
    <FileRows>
      {files.map((file) => (
        <FileRow
          key={file.id}
          name={file.fileName}
          action={<DownloadButton file={file} download={download} expiredHint={expiredHint} onStale={onStale} />}
        >
          <FileSize bytes={file.size} />
        </FileRow>
      ))}
    </FileRows>
  )
}

function DownloadButton({
  file,
  download,
  expiredHint,
  onStale,
}: {
  file: StoredFile
  download: (fileId: Guid) => Promise<FileDownload>
  expiredHint: string
  onStale?: () => void
}) {
  const mutation = useMutation({
    mutationFn: () => download(file.id),
    meta: { toastError: false },
    onSuccess: ({ url }) => {
      // The link answers with Content-Disposition: attachment, so the page stays where it is. It lasts 5 minutes and
      // works without signing in, so it is used at once and never kept.
      window.location.assign(url)
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 410) return toast.error(`${file.fileName} has expired.`)
      if (error instanceof ApiError && error.status === 404) {
        toast.error(`${file.fileName} is no longer available.`)
        return onStale?.()
      }
      toast.error(errorMessage(error))
    },
  })

  const gone = mutation.error instanceof ApiError && mutation.error.status === 410
  if (!file.available || gone) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="text-xs text-muted-foreground">Expired</span>
        </TooltipTrigger>
        <TooltipContent>{expiredHint}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Download ${file.fileName}`}
      onClick={() => mutation.mutate()}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? <Spinner /> : <DownloadIcon />}
    </Button>
  )
}
