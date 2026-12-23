"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { InfoIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLayoutEffect, useRef, useState } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { saveTask, TaskFileUploadError } from "@/components/tasks/save-task"
import { TaskFilesField } from "@/components/tasks/task-files-field"
import { useTaskFiles } from "@/components/tasks/use-task-files"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCategories } from "@/hooks/use-categories"
import { useCurrentUser } from "@/hooks/use-current-user"
import { ApiError, errorMessage } from "@/lib/api/client"
import { queryKeys } from "@/lib/api/query-keys"
import { isAbortError } from "@/lib/api/storage"
import type { Guid, Task, TaskFields } from "@/lib/api/types"
import { fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { LIMITS, longText, moneySchema } from "@/lib/validation"

const CURRENCIES = ["USD", "EUR", "GBP", "AUD", "CAD", "INR", "LKR", "SGD"]

const schema = z.object({
  title: longText(LIMITS.taskTitleMin, LIMITS.taskTitleMax, "Give the task a title."),
  categoryId: z.string().min(1, "Choose a category."),
  description: longText(LIMITS.taskDescriptionMin, LIMITS.taskDescriptionMax, "Describe the task."),
  budget: moneySchema,
  currency: z.string().regex(/^[A-Za-z]{3}$/, "Use a three-letter currency code."),
  deadline: z
    .string()
    .min(1, "Choose a deadline.")
    .refine((value) => new Date(value).getTime() > Date.now(), "The deadline must be in the future."),
})

type Values = z.infer<typeof schema>

function toRequest(values: Values): TaskFields {
  return {
    title: values.title.trim(),
    categoryId: values.categoryId,
    description: values.description.trim(),
    budget: Number(values.budget),
    currency: values.currency.toUpperCase(),
    deadline: fromDateTimeLocalValue(values.deadline),
  }
}

const FIELD_MAP = ["title", "categoryId", "description", "budget", "currency", "deadline"] as const

/** What went wrong with a file, in words: the API's message, storage's, or the connection's. */
function uploadFailure(cause: unknown): string {
  if (cause instanceof ApiError || (cause instanceof Error && cause.name === "TypeError")) return errorMessage(cause)
  return cause instanceof Error ? cause.message : "The upload failed."
}

/**
 * Creates a task (as a draft or published at once) or edits one that is still a draft or open, with its files. A new
 * task with files is made as a draft first; if a later step fails, saving again carries on with that draft.
 */
export function TaskForm({ task }: { task?: Task }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: categories } = useCategories()
  const { data: user } = useCurrentUser()
  const editing = !!task

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: task
      ? {
          title: task.title,
          categoryId: task.category.id,
          description: task.description,
          budget: task.budget.toFixed(2),
          currency: task.currency,
          deadline: toDateTimeLocalValue(task.deadline),
        }
      : { title: "", categoryId: "", description: "", budget: "", currency: "USD", deadline: "" },
  })

  const files = useTaskFiles(task?.files)
  const [filesError, setFilesError] = useState<string>()
  // The draft a failed save of a new task left behind: saving again must carry on with it.
  const [draftId, setDraftId] = useState<Guid>()
  const abort = useRef<AbortController>(null)
  const visible = useRef(true)
  const saved = useRef(false)

  const save = useMutation({
    mutationFn: ({ values, publish }: { values: Values; publish: boolean }) => {
      abort.current = new AbortController()
      return saveTask({
        taskId: task?.id ?? draftId,
        fields: toRequest(values),
        publish,
        newFiles: files.pending,
        removedFileIds: files.removedFileIds,
        signal: abort.current.signal,
        onDraftCreated: setDraftId,
        onUploadStarted: files.events.started,
        onProgress: files.events.progress,
        onUploaded: files.events.uploaded,
      })
    },
    meta: { toastError: false },
    onSuccess: (result, { publish }) => {
      saved.current = true
      queryClient.setQueryData(queryKeys.tasks.detail(result.id), result)
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
      toast.success(editing ? "Changes saved." : publish ? "Task published." : "Draft saved.")
      if (visible.current) router.push(`/tasks/${result.id}`)
      else resetAfterSave()
    },
    onError: (error) => {
      // A draft, or some of the files, may have been saved before the failure.
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
      const cause = error instanceof TaskFileUploadError ? error.cause : error
      if (isAbortError(cause)) return files.events.stopped()
      if (error instanceof TaskFileUploadError) {
        const message = uploadFailure(cause)
        const name = files.pending.find((p) => p.key === error.key)?.file.name ?? "A file"
        files.events.failed(error.key, message, error.fileId)
        return toast.error(`${name} was not uploaded.`, { description: message })
      }
      if (error instanceof ApiError && error.status === 409) return toast.error(errorMessage(error))
      handleFormError(error, form.setError, FIELD_MAP)
    },
  })

  function resetAfterSave() {
    saved.current = false
    save.reset()
    files.clear()
    setDraftId(undefined)
    setFilesError(undefined)
    if (!editing) form.reset()
  }

  // The page stays mounted, hidden, after leaving it. Leaving stops an upload in progress (the files stay picked), and
  // once the task was saved the form starts afresh: otherwise the next new task would carry on with this one.
  useLayoutEffect(() => {
    visible.current = true
    return () => {
      visible.current = false
      abort.current?.abort()
      if (saved.current) resetAfterSave()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run on show and hide only
  }, [])

  const busy = save.isPending || save.isSuccess
  const errors = form.formState.errors
  const descriptionLength = useWatch({ control: form.control, name: "description" }).length
  const canPublish = user?.emailVerified ?? false

  const submit = (publish: boolean) =>
    form.handleSubmit((values) => {
      if (files.hasInvalid) return setFilesError("Remove the files that can't be added.")
      setFilesError(undefined)
      save.mutate({ values, publish })
    })

  return (
    <form noValidate onSubmit={submit(!editing && canPublish)}>
      <Card>
        <CardContent className="py-6">
          <FieldGroup>
            <Field data-invalid={!!errors.title}>
              <FieldLabel htmlFor="title">Title</FieldLabel>
              <Input
                id="title"
                placeholder="e.g. Proofread a 3,000-word history essay"
                aria-invalid={!!errors.title}
                {...form.register("title")}
              />
              {errors.title ? (
                <FieldError errors={[errors.title]} />
              ) : (
                <FieldDescription>A short summary people will see in the list.</FieldDescription>
              )}
            </Field>

            <Field data-invalid={!!errors.categoryId}>
              <FieldLabel htmlFor="categoryId">Category</FieldLabel>
              <Controller
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="categoryId" className="w-full" aria-invalid={!!errors.categoryId}>
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <FieldError errors={[errors.categoryId]} />
            </Field>

            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                rows={9}
                placeholder="What needs doing, what you'll provide, and what a good result looks like."
                aria-invalid={!!errors.description}
                {...form.register("description")}
              />
              <div className="flex justify-between gap-2">
                {errors.description ? (
                  <FieldError errors={[errors.description]} />
                ) : (
                  <FieldDescription>At least {LIMITS.taskDescriptionMin} characters.</FieldDescription>
                )}
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {descriptionLength}/{LIMITS.taskDescriptionMax}
                </span>
              </div>
            </Field>

            <TaskFilesField files={files} canUpload={canPublish} busy={busy} error={filesError} />

            <div className="grid gap-4 sm:grid-cols-[1fr_7rem_1fr]">
              <Field data-invalid={!!errors.budget}>
                <FieldLabel htmlFor="budget">Budget</FieldLabel>
                <Input
                  id="budget"
                  inputMode="decimal"
                  placeholder="50.00"
                  aria-invalid={!!errors.budget}
                  {...form.register("budget")}
                />
                {errors.budget ? (
                  <FieldError errors={[errors.budget]} />
                ) : (
                  <FieldDescription>A fixed price for the whole task.</FieldDescription>
                )}
              </Field>
              <Field data-invalid={!!errors.currency}>
                <FieldLabel htmlFor="currency">Currency</FieldLabel>
                <Controller
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger id="currency" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[...new Set([field.value, ...CURRENCIES])].map((code) => (
                          <SelectItem key={code} value={code}>
                            {code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError errors={[errors.currency]} />
              </Field>
              <Field data-invalid={!!errors.deadline}>
                <FieldLabel htmlFor="deadline">Deadline</FieldLabel>
                <Input
                  id="deadline"
                  type="datetime-local"
                  aria-invalid={!!errors.deadline}
                  {...form.register("deadline")}
                />
                {errors.deadline ? (
                  <FieldError errors={[errors.deadline]} />
                ) : (
                  <FieldDescription>In your time zone.</FieldDescription>
                )}
              </Field>
            </div>

            {draftId && !editing && (
              <Alert>
                <InfoIcon />
                <AlertDescription>
                  Your task is saved as a draft. Saving again carries on with it, and it stays in My tasks if you leave.
                </AlertDescription>
              </Alert>
            )}

            {!editing && !canPublish && (
              <Alert>
                <InfoIcon />
                <AlertDescription>
                  Verify your email to publish. Until then you can save this task as a draft and publish it later.
                </AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" asChild className="w-full sm:w-auto">
            <Link href={task ? `/tasks/${task.id}` : "/my-tasks"}>Cancel</Link>
          </Button>
          {editing ? (
            <Button type="submit" disabled={busy} className="w-full sm:w-auto">
              {busy && <Spinner />}
              Save changes
            </Button>
          ) : (
            <>
              {canPublish && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  className="w-full sm:w-auto"
                  onClick={submit(false)}
                >
                  {busy && save.variables?.publish === false && <Spinner />}
                  Save as draft
                </Button>
              )}
              <Button type="submit" disabled={busy} className="w-full sm:w-auto">
                {busy && save.variables?.publish !== false && <Spinner />}
                {canPublish ? "Publish task" : "Save as draft"}
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </form>
  )
}
