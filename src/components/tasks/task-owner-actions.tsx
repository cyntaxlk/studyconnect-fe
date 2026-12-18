"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PencilIcon, SendIcon, Trash2Icon, XCircleIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useCurrentUser } from "@/hooks/use-current-user"
import { queryKeys } from "@/lib/api/query-keys"
import { tasksApi } from "@/lib/api/tasks"
import type { Task } from "@/lib/api/types"

/** What the requester can do with their task: edit and cancel while draft or open, publish or delete a draft. */
export function TaskOwnerActions({ task }: { task: Task }) {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data: user } = useCurrentUser()

  const onChanged = (updated: Task) => {
    queryClient.setQueryData(queryKeys.tasks.detail(updated.id), updated)
    queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
  }

  const publish = useMutation({
    mutationFn: () => tasksApi.publish(task.id),
    onSuccess: (updated) => {
      onChanged(updated)
      toast.success("Task published. People can now send proposals.")
    },
  })
  const cancel = useMutation({
    mutationFn: () => tasksApi.cancel(task.id),
    onSuccess: (updated) => {
      onChanged(updated)
      queryClient.invalidateQueries({ queryKey: queryKeys.proposals.all })
      toast.success("Task cancelled.")
    },
  })
  const remove = useMutation({
    mutationFn: () => tasksApi.remove(task.id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.tasks.detail(task.id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.tasks.all })
      toast.success("Draft deleted.")
      router.replace("/my-tasks")
    },
  })

  if (task.takenDownAt) return null
  const editable = task.status === "Draft" || task.status === "Open"
  if (!editable) return null

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" asChild>
        <Link href={`/tasks/${task.id}/edit`}>
          <PencilIcon /> Edit
        </Link>
      </Button>
      {task.status === "Draft" && (
        <>
          <Button
            size="sm"
            onClick={() => publish.mutate()}
            disabled={publish.isPending || !user?.emailVerified}
            title={user?.emailVerified ? undefined : "Verify your email to publish"}
          >
            {publish.isPending ? <Spinner /> : <SendIcon />} Publish
          </Button>
          <ConfirmDialog
            trigger={
              <Button variant="ghost" size="sm" className="text-destructive">
                <Trash2Icon /> Delete
              </Button>
            }
            title="Delete this draft?"
            description="The draft is removed for good. This cannot be undone."
            confirmLabel="Delete draft"
            destructive
            onConfirm={() => remove.mutateAsync()}
          />
        </>
      )}
      {task.status === "Open" && (
        <ConfirmDialog
          trigger={
            <Button variant="ghost" size="sm" className="text-destructive">
              <XCircleIcon /> Cancel task
            </Button>
          }
          title="Cancel this task?"
          description="It leaves the marketplace and every pending proposal on it is closed. This cannot be undone."
          confirmLabel="Cancel task"
          destructive
          onConfirm={() => cancel.mutateAsync()}
        />
      )}
    </div>
  )
}
