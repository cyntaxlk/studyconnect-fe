"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { PaperclipIcon, XIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useContractActions } from "@/components/contracts/use-contract-actions"
import { useDeliveryUploads } from "@/components/contracts/use-delivery-uploads"
import { FileDropZone, FileProblem, FileRow, FileRows, FileSize, UploadProgress } from "@/components/shared/files"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { formatBytes } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { LIMITS } from "@/lib/validation"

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

  function addFiles(files: File[]) {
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
              <FileDropZone onFiles={addFiles} disabled={busy}>
                Up to {LIMITS.filesPerDelivery} files, {formatBytes(LIMITS.fileMaxBytes)} each. No programs or scripts.
              </FileDropZone>
              {uploads.items.length > 0 && (
                <FileRows>
                  {uploads.items.map((item) => (
                    <FileRow
                      key={item.key}
                      name={item.name}
                      action={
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
                      }
                    >
                      {item.status === "error" ? (
                        <FileProblem>{item.error}</FileProblem>
                      ) : item.status === "uploading" ? (
                        <UploadProgress value={item.progress} label={`Uploading ${item.name}`} />
                      ) : (
                        <FileSize bytes={item.size} />
                      )}
                    </FileRow>
                  ))}
                </FileRows>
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
