"use client"

import { useCallback, useRef, useState } from "react"

import { ApiError, errorMessage } from "@/lib/api/client"
import { contractsApi } from "@/lib/api/contracts"
import type { FileUploadForm } from "@/lib/api/types"
import { formatBytes } from "@/lib/format"
import { isBlockedFileName, LIMITS } from "@/lib/validation"

export interface UploadItem {
  key: string
  name: string
  size: number
  status: "uploading" | "done" | "error"
  progress: number
  error?: string
  /** The API's id for the file, once it has one. */
  fileId?: string
}

/** Posts the file straight to storage with the form the API signed: every field in order, the file last. */
function postToStorage(form: FileUploadForm, file: File, onProgress: (fraction: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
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
    xhr.send(body)
  })
}

/**
 * Files for the next delivery. Each one is registered with the API, uploaded to storage directly, and listed here
 * until the delivery is submitted. Files left behind are deleted by the API after a day.
 */
export function useDeliveryUploads(contractId: string) {
  const [items, setItems] = useState<UploadItem[]>([])
  const counter = useRef(0)

  const itemsRef = useRef<UploadItem[]>([])

  const patch = useCallback((key: string, change: Partial<UploadItem>) => {
    itemsRef.current = itemsRef.current.map((item) => (item.key === key ? { ...item, ...change } : item))
    setItems(itemsRef.current)
  }, [])

  const upload = useCallback(
    async (key: string, file: File) => {
      try {
        const { file: registered, upload: form } = await contractsApi.startFileUpload(contractId, {
          fileName: file.name,
          contentType: file.type || undefined,
          size: file.size,
        })
        patch(key, { fileId: registered.id })
        await postToStorage(form, file, (fraction) => patch(key, { progress: Math.round(fraction * 100) }))
        patch(key, { status: "done", progress: 100 })
      } catch (e) {
        patch(key, { status: "error", error: e instanceof ApiError ? errorMessage(e) : (e as Error).message })
      }
    },
    [contractId, patch],
  )

  /** Checks and starts uploading the files; answers how many were taken (the rest would pass the per-delivery limit). */
  const add = useCallback(
    (files: FileList | File[]) => {
      const room = LIMITS.filesPerDelivery - itemsRef.current.filter((i) => i.status !== "error").length
      const accepted = Array.from(files).slice(0, Math.max(0, room))
      const added = accepted.map((file) => {
        const key = `f${counter.current++}`
        let error: string | undefined
        if (file.size === 0) error = "The file is empty."
        else if (file.size > LIMITS.fileMaxBytes) error = `Larger than ${formatBytes(LIMITS.fileMaxBytes)}.`
        else if (isBlockedFileName(file.name)) error = "Programs and scripts cannot be delivered."
        const item: UploadItem = {
          key,
          name: file.name,
          size: file.size,
          status: error ? "error" : "uploading",
          progress: 0,
          error,
        }
        return { item, file }
      })
      itemsRef.current = [...itemsRef.current, ...added.map((a) => a.item)]
      setItems(itemsRef.current)
      for (const { item, file } of added) if (item.status === "uploading") void upload(item.key, file)
      return accepted.length
    },
    [upload],
  )

  const remove = useCallback(
    (key: string) => {
      const item = itemsRef.current.find((i) => i.key === key)
      // Tell the API too, so the file stops counting against the contract's limit.
      if (item?.fileId) void contractsApi.removeFile(contractId, item.fileId).catch(() => undefined)
      itemsRef.current = itemsRef.current.filter((i) => i.key !== key)
      setItems(itemsRef.current)
    },
    [contractId],
  )

  const clear = useCallback(() => {
    itemsRef.current = []
    setItems([])
  }, [])

  const uploading = items.some((i) => i.status === "uploading")
  const fileIds = items.filter((i) => i.status === "done" && i.fileId).map((i) => i.fileId!)

  return { items, add, remove, clear, uploading, fileIds }
}
