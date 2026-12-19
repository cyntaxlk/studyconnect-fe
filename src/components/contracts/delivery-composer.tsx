"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { FileIcon, PaperclipIcon, UploadIcon, XIcon } from "lucide-react"
import { useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useContractActions } from "@/components/contracts/use-contract-actions"
import { useDeliveryUploads } from "@/components/contracts/use-delivery-uploads"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { formatBytes } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { LIMITS } from "@/lib/validation"
import { cn } from "@/lib/utils"

const schema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Say what you delivered.")
    .max(LIMITS.longTextMax, `Use at most ${LIMITS.longTextMax} characters.`),
})

type Values = z.infer<typeof schema>

/** The worker hands in the work: a message and up to 10 files, uploaded straight to storage. */
export function DeliveryComposer({ contractId, revision }: { contractId: string; revision: boolean }) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { message: "" } })
  const uploads = useDeliveryUploads(contractId)
  const { deliver } = useContractActions(contractId)
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function addFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const taken = uploads.add(files)
    if (taken < files.length) toast.error(`A delivery takes at most ${LIMITS.filesPerDelivery} files.`)
  }

  const submit = form.handleSubmit(async (values) => {
    try {
      await deliver.mutateAsync({ message: values.message.trim(), fileIds: uploads.fileIds })
      form.reset()
      uploads.clear()
    } catch (error) {
      handleFormError(error, form.setError, ["message"])
    }
  })

  const errors = form.formState.errors
  const busy = form.formState.isSubmitting

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{revision ? "Deliver the revised work" : "Deliver the work"}</CardTitle>
        <CardDescription>The requester will approve it or ask for changes.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.message}>
              <FieldLabel htmlFor="delivery-message">Message</FieldLabel>
              <Textarea
                id="delivery-message"
                rows={5}
                placeholder="What you did, anything the requester should check, and how to use the files."
                aria-invalid={!!errors.message}
                {...form.register("message")}
              />
              <FieldError errors={[errors.message]} />
            </Field>

            <Field>
              <FieldLabel>Files</FieldLabel>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  addFiles(e.dataTransfer.files)
                }}
                className={cn(
                  "flex w-full flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-6 text-sm text-muted-foreground transition-colors hover:bg-muted/40",
                  dragging && "border-primary bg-primary/5",
                )}
              >
                <UploadIcon className="size-5" />
                <span>
                  <span className="font-medium text-foreground">Choose files</span> or drop them here
                </span>
                <span className="text-xs">
                  Up to {LIMITS.filesPerDelivery} files, {formatBytes(LIMITS.fileMaxBytes)} each. No programs or
                  scripts.
                </span>
              </button>
              <input
                ref={inputRef}
                type="file"
                multiple
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  addFiles(e.target.files)
                  e.target.value = ""
                }}
              />
              {uploads.items.length > 0 && (
                <ul className="divide-y rounded-lg border">
                  {uploads.items.map((item) => (
                    <li key={item.key} className="flex items-center gap-3 px-3 py-2">
                      <FileIcon className="size-4 shrink-0 text-muted-foreground" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm">{item.name}</p>
                        {item.status === "error" ? (
                          <p className="text-xs text-destructive">{item.error}</p>
                        ) : item.status === "uploading" ? (
                          <div className="mt-1 h-1 overflow-hidden rounded-full bg-muted">
                            <div className="h-full bg-primary transition-all" style={{ width: `${item.progress}%` }} />
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">{formatBytes(item.size)}</p>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => uploads.remove(item.key)}
                        disabled={busy}
                      >
                        <XIcon />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <FieldDescription>
                <PaperclipIcon className="mr-1 inline size-3" />
                Files are optional; you can also deliver a message alone.
              </FieldDescription>
            </Field>

            <div className="flex justify-end">
              <Button type="submit" disabled={busy || uploads.uploading}>
                {(busy || uploads.uploading) && <Spinner />}
                {uploads.uploading ? "Uploading…" : "Submit delivery"}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
