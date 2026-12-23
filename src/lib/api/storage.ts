import type { FileUploadForm } from "@/lib/api/types"

/**
 * Posts the file straight to storage with the form the API signed: every field in order, the file last, and no bearer
 * token or other header. Storage takes only the size and content type the upload was started with.
 */
export function postToStorage(
  form: FileUploadForm,
  file: File,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const cancelled = () => reject(new DOMException("The upload was cancelled.", "AbortError"))
    if (signal?.aborted) return cancelled()

    const body = new FormData()
    for (const field of form.fields) body.append(field.name, field.value)
    body.append("file", file)

    const xhr = new XMLHttpRequest()
    xhr.open("POST", form.url)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Storage refused the upload (${xhr.status}).`))
    xhr.onerror = () => reject(new Error("The upload failed. Check your connection and try again."))
    xhr.onabort = cancelled
    signal?.addEventListener("abort", () => xhr.abort(), { once: true })
    xhr.send(body)
  })
}

/** True for the rejection `postToStorage` gives when its signal aborts it. */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
}
