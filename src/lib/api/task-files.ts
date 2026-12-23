import { postToStorage } from "@/lib/api/storage"
import { tasksApi } from "@/lib/api/tasks"
import type { Guid, TaskFile } from "@/lib/api/types"

/**
 * Puts one file on a task: starts the upload, posts the file to storage, then completes it. If a step fails it drops the
 * upload, so it does not count towards the task's unfinished uploads and trying again starts clean. `onStarted` gets the
 * file's id as soon as the API gives one.
 */
export async function uploadTaskFile(
  taskId: Guid,
  file: File,
  onProgress: (fraction: number) => void,
  options: { signal?: AbortSignal; onStarted?: (fileId: Guid) => void } = {},
): Promise<TaskFile> {
  const { file: started, upload } = await tasksApi.startFileUpload(taskId, {
    fileName: file.name,
    contentType: file.type || undefined,
    size: file.size,
  })
  options.onStarted?.(started.id)
  try {
    await postToStorage(upload, file, onProgress, options.signal)
    return await tasksApi.completeFileUpload(taskId, started.id)
  } catch (error) {
    await tasksApi.removeFile(taskId, started.id).catch(() => undefined)
    throw error
  }
}
