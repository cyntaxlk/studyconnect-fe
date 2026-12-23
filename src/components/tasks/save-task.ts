import { ApiError } from "@/lib/api/client"
import { uploadTaskFile } from "@/lib/api/task-files"
import { tasksApi } from "@/lib/api/tasks"
import type { Guid, Task, TaskFields, TaskFile } from "@/lib/api/types"

export interface PendingTaskFile {
  key: string
  file: File
  /** The id an earlier, failed attempt got for it: that file may be on the task although the answer never arrived. */
  lastFileId?: Guid
}

/** A file that could not be put on the task. `cause` is what failed: the API's answer, storage's, or the connection. */
export class TaskFileUploadError extends Error {
  readonly key: string
  readonly fileId: Guid | undefined
  override readonly cause: unknown

  constructor(key: string, fileId: Guid | undefined, cause: unknown) {
    super(cause instanceof Error ? cause.message : "The file could not be uploaded.")
    this.name = "TaskFileUploadError"
    this.key = key
    this.fileId = fileId
    this.cause = cause
  }
}

export interface SaveTaskInput {
  /** The task being edited, or the draft an earlier attempt created. */
  taskId?: Guid
  fields: TaskFields
  /** Publish once every file is on the task. Only for a new task or its draft. */
  publish: boolean
  newFiles: PendingTaskFile[]
  removedFileIds: Guid[]
  signal?: AbortSignal
  /** Keep the id: a retry must pass it as `taskId`, or it would leave a second draft behind. */
  onDraftCreated: (taskId: Guid) => void
  onUploadStarted: (key: string) => void
  onProgress: (key: string, fraction: number) => void
  /** Take the file out of `newFiles`: a retry must not upload it again. */
  onUploaded: (key: string, saved: TaskFile) => void
}

/**
 * Saves the task form: the fields, then removed files, then new files one by one, then publishes. Files need a task to
 * belong to, so a new task with files is made as a draft first. Stops at the first failure; calling it again with what
 * is left carries on from there.
 */
export async function saveTask(input: SaveTaskInput): Promise<Task> {
  const { signal } = input
  const changesFiles = input.newFiles.length > 0 || input.removedFileIds.length > 0

  let taskId = input.taskId
  let saved: Task
  if (taskId) {
    saved = await tasksApi.update(taskId, input.fields)
  } else if (!changesFiles) {
    return tasksApi.create({ ...input.fields, publish: input.publish })
  } else {
    saved = await tasksApi.create({ ...input.fields, publish: false })
    taskId = saved.id
    input.onDraftCreated(taskId)
  }

  // Removals first: they make room for the new files.
  for (const fileId of input.removedFileIds) {
    signal?.throwIfAborted()
    await tasksApi.removeFile(taskId, fileId).catch((error: unknown) => {
      if (!(error instanceof ApiError && error.status === 404)) throw error
    })
  }

  // A file whose earlier attempt lost its answer may already be on the task: the update answered with its files.
  const onTask = new Map(saved.files.map((file) => [file.id, file]))

  // One after another, so each upload form gets its full 30 minutes.
  for (const pending of input.newFiles) {
    const already = pending.lastFileId && onTask.get(pending.lastFileId)
    if (already) {
      input.onUploaded(pending.key, already)
      continue
    }

    signal?.throwIfAborted()
    input.onUploadStarted(pending.key)
    let fileId: Guid | undefined
    try {
      const file = await uploadTaskFile(taskId, pending.file, (fraction) => input.onProgress(pending.key, fraction), {
        signal,
        onStarted: (id) => (fileId = id),
      })
      input.onUploaded(pending.key, file)
    } catch (error) {
      throw new TaskFileUploadError(pending.key, fileId, error)
    }
  }

  signal?.throwIfAborted()
  if (input.publish) return tasksApi.publish(taskId)
  return changesFiles ? tasksApi.get(taskId) : saved
}
