"use client"

import { XIcon } from "lucide-react"

import { FileDropZone, FileProblem, FileRow, FileRows, FileSize, UploadProgress } from "@/components/shared/files"
import type { useTaskFiles } from "@/components/tasks/use-task-files"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { formatBytes } from "@/lib/format"
import { LIMITS } from "@/lib/validation"

/**
 * The task's documents in the form: those on it, with a remove button, and those picked, which upload on save. Only a
 * verified email can upload; removing works without.
 */
export function TaskFilesField({
  files,
  canUpload,
  busy,
  error,
}: {
  files: ReturnType<typeof useTaskFiles>
  canUpload: boolean
  busy: boolean
  error?: string
}) {
  const full = files.count >= LIMITS.filesPerTask
  const empty = files.current.length === 0 && files.picked.length === 0

  return (
    <Field data-invalid={!!error}>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel>Files (optional)</FieldLabel>
        <span className="text-xs text-muted-foreground tabular-nums">
          {files.count}/{LIMITS.filesPerTask}
        </span>
      </div>
      <FileDropZone onFiles={files.pick} disabled={!canUpload || busy || full}>
        {full
          ? `A task takes at most ${LIMITS.filesPerTask} files. Remove one to add another.`
          : `A brief, a rubric or readings: up to ${LIMITS.filesPerTask} files, ${formatBytes(LIMITS.fileMaxBytes)} each. No programs or scripts.`}
      </FileDropZone>

      {!empty && (
        <FileRows>
          {files.current.map((file) => (
            <FileRow
              key={file.id}
              name={file.fileName}
              action={<RemoveButton name={file.fileName} disabled={busy} onClick={() => files.remove(file.id)} />}
            >
              <FileSize bytes={file.size} />
            </FileRow>
          ))}
          {files.picked.map((item) => (
            <FileRow
              key={item.key}
              name={item.file.name}
              action={<RemoveButton name={item.file.name} disabled={busy} onClick={() => files.unpick(item.key)} />}
            >
              {item.status === "uploading" ? (
                <UploadProgress value={item.progress} label={`Uploading ${item.file.name}`} />
              ) : item.status === "invalid" ? (
                <FileProblem>{item.error} Remove it to save.</FileProblem>
              ) : item.status === "failed" ? (
                <FileProblem>{item.error} Save again to retry, or remove it.</FileProblem>
              ) : (
                <p className="text-xs text-muted-foreground">{formatBytes(item.file.size)} · uploads when you save</p>
              )}
            </FileRow>
          ))}
        </FileRows>
      )}

      {error ? (
        <FieldError>{error}</FieldError>
      ) : canUpload ? (
        <FieldDescription>
          Anyone who can see the task can download its files, so leave out anything private.
        </FieldDescription>
      ) : (
        <FieldDescription>Verify your email to add files. You can still save the task as a draft.</FieldDescription>
      )}
    </Field>
  )
}

function RemoveButton({ name, disabled, onClick }: { name: string; disabled: boolean; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={`Remove ${name}`}
      disabled={disabled}
      onClick={onClick}
    >
      <XIcon />
    </Button>
  )
}
