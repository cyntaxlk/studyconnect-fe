"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { InfoIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCategories } from "@/hooks/use-categories"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import type { Task, TaskFields } from "@/lib/api/types"
import { formatMoney, fromDateTimeLocalValue, toDateTimeLocalValue } from "@/lib/format"
import { handleFormError } from "@/lib/forms"
import { LIMITS, longText, moneySchema } from "@/lib/validation"

/** Tasks are priced in Sri Lankan rupees only: the API refuses any other currency. */
const CURRENCY = "LKR"

const schema = z.object({
  title: longText(LIMITS.taskTitleMin, LIMITS.taskTitleMax, "Give the task a title."),
  categoryId: z.string().min(1, "Choose a category."),
  description: longText(LIMITS.taskDescriptionMin, LIMITS.taskDescriptionMax, "Describe the task."),
  budget: moneySchema,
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
    currency: CURRENCY,
    deadline: fromDateTimeLocalValue(values.deadline),
  }
}

/** The API's field names onto the form's. The currency has no field of its own, so its error shows under the budget. */
const FIELD_MAP = {
  title: "title",
  categoryId: "categoryId",
  description: "description",
  budget: "budget",
  currency: "budget",
  deadline: "deadline",
} as const

/** Creates a task (as a draft or published at once) or edits one that is still a draft or open. */
export function TaskForm({ task }: { task?: Task }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: categories } = useCategories()
  const { data: user } = useCurrentUser()
  const editing = !!task
  /** A task priced before rupees became the only currency: saving it moves it to LKR, at an amount entered again. */
  const oldCurrency = task && task.currency.toUpperCase() !== CURRENCY ? task.currency.toUpperCase() : null

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: task
      ? {
          title: task.title,
          categoryId: task.category.id,
          description: task.description,
          budget: oldCurrency ? "" : task.budget.toFixed(2),
          deadline: toDateTimeLocalValue(task.deadline),
        }
      : { title: "", categoryId: "", description: "", budget: "", deadline: "" },
  })

  const onSaved = (saved: Task, message: string) => {
    queryClient.setQueryData(queryKeys.tasks.detail(saved.id), saved)
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
    toast.success(message)
    router.push(`/tasks/${saved.id}`)
  }

  const create = useMutation({
    mutationFn: ({ values, publish }: { values: Values; publish: boolean }) =>
      tasksApi.create({ ...toRequest(values), publish }),
    meta: { toastError: false },
    onSuccess: (saved, { publish }) => onSaved(saved, publish ? "Task published." : "Draft saved."),
    onError: (error) => handleFormError(error, form.setError, FIELD_MAP),
  })

  const update = useMutation({
    mutationFn: (values: Values) => tasksApi.update(task!.id, toRequest(values)),
    meta: { toastError: false },
    onSuccess: (saved) => onSaved(saved, "Changes saved."),
    onError: (error) => handleFormError(error, form.setError, FIELD_MAP),
  })

  const busy = create.isPending || update.isPending || create.isSuccess || update.isSuccess
  const errors = form.formState.errors
  const descriptionLength = useWatch({ control: form.control, name: "description" }).length
  const canPublish = user?.emailVerified ?? false

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((values) =>
        editing ? update.mutate(values) : create.mutate({ values, publish: canPublish }),
      )}
    >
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

            {oldCurrency && task && (
              <Alert>
                <InfoIcon />
                <AlertDescription>
                  This task is priced at {formatMoney(task.budget, oldCurrency)}. Tasks are now priced in Sri Lankan
                  rupees only, so enter its budget again in LKR.
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.budget}>
                <FieldLabel htmlFor="budget">Budget (LKR)</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <InputGroupText>Rs</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="budget"
                    inputMode="decimal"
                    placeholder="5000.00"
                    aria-invalid={!!errors.budget}
                    {...form.register("budget")}
                  />
                </InputGroup>
                {errors.budget ? (
                  <FieldError errors={[errors.budget]} />
                ) : (
                  <FieldDescription>A fixed price for the whole task, in Sri Lankan rupees.</FieldDescription>
                )}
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
                  onClick={form.handleSubmit((values) => create.mutate({ values, publish: false }))}
                >
                  {busy && create.variables?.publish === false && <Spinner />}
                  Save as draft
                </Button>
              )}
              <Button type="submit" disabled={busy} className="w-full sm:w-auto">
                {busy && create.variables?.publish !== false && <Spinner />}
                {canPublish ? "Publish task" : "Save as draft"}
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    </form>
  )
}
