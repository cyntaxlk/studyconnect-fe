"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import type { PendingTaskFile } from "@/components/tasks/save-task"
import type { Guid, TaskFile } from "@/lib/api/types"
import { fileProblem, LIMITS } from "@/lib/validation"

export interface PickedFile extends PendingTaskFile {
  /** `invalid`: refused before uploading, and never sent; `failed`: the last save could not upload it. */
  status: "waiting" | "uploading" | "failed" | "invalid"
  progress: number
  error?: string
}

const NO_FILES: TaskFile[] = []

/**
 * The task form's files. Files are only picked here and sent on save, so leaving the form changes nothing. `taskFiles`
 * are the files the task has now (none for a new task).
 */
export function useTaskFiles(taskFiles: TaskFile[] = NO_FILES) {
  const [picked, setPicked] = useState<PickedFile[]>([])
  // Put on the task by an earlier save that then failed, before the task is loaded again.
  const [uploaded, setUploaded] = useState<TaskFile[]>([])
  const [removedIds, setRemovedIds] = useState<Guid[]>([])
  const counter = useRef(0)

  const current = useMemo(() => {
    const byId = new Map([...taskFiles, ...uploaded].map((file) => [file.id, file]))
    return [...byId.values()].filter((file) => !removedIds.includes(file.id))
  }, [taskFiles, uploaded, removedIds])

  // The API only counts files already on the task, so a sixth file would fail late, at complete.
  const count = current.length + picked.filter((p) => p.status !== "invalid").length

  const pick = useCallback(
    (files: File[]) => {
      let room = LIMITS.filesPerTask - count
      const added: PickedFile[] = []
      let refused = 0
      for (const file of files) {
        const error = fileProblem(file, "added to a task")
        if (!error && room <= 0) {
          refused++
          continue
        }
        if (!error) room--
        added.push({ key: `t${counter.current++}`, file, status: error ? "invalid" : "waiting", progress: 0, error })
      }
      if (refused > 0) toast.error(`A task takes at most ${LIMITS.filesPerTask} files.`)
      setPicked((prev) => [...prev, ...added])
    },
    [count],
  )

  const patch = useCallback((key: string, change: Partial<PickedFile>) => {
    setPicked((prev) => prev.map((p) => (p.key === key ? { ...p, ...change } : p)))
  }, [])

  const unpick = useCallback(
    (key: string) => {
      const lastFileId = picked.find((p) => p.key === key)?.lastFileId
      // An earlier attempt may have put it on the task without saying so: the next save removes it, if it is there.
      if (lastFileId) setRemovedIds((ids) => [...ids, lastFileId])
      setPicked((prev) => prev.filter((p) => p.key !== key))
    },
    [picked],
  )

  const remove = useCallback((fileId: Guid) => setRemovedIds((ids) => [...ids, fileId]), [])

  /** While saving. */
  const events = useMemo(
    () => ({
      started: (key: string) => patch(key, { status: "uploading", progress: 0, error: undefined }),
      progress: (key: string, fraction: number) => patch(key, { progress: Math.round(fraction * 100) }),
      uploaded: (key: string, saved: TaskFile) => {
        setPicked((prev) => prev.filter((p) => p.key !== key))
        setUploaded((prev) => [...prev, saved])
      },
      failed: (key: string, error: string, fileId: Guid | undefined) =>
        setPicked((prev) =>
          prev.map((p) => (p.key === key ? { ...p, status: "failed", error, lastFileId: fileId ?? p.lastFileId } : p)),
        ),
      /** After a cancelled save: nothing is uploading any more. */
      stopped: () =>
        setPicked((prev) => prev.map((p) => (p.status === "uploading" ? { ...p, status: "waiting", progress: 0 } : p))),
    }),
    [patch],
  )

  const clear = useCallback(() => {
    setPicked([])
    setUploaded([])
    setRemovedIds([])
  }, [])

  const pending = picked.filter((p) => p.status !== "invalid")
  const hasInvalid = picked.some((p) => p.status === "invalid")

  return {
    picked,
    current,
    count,
    pick,
    unpick,
    remove,
    events,
    clear,
    pending,
    hasInvalid,
    removedFileIds: removedIds,
  }
}
