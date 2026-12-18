"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo } from "react"

type Value = string | number | boolean | null | undefined

/**
 * List filters and the page number kept in the URL, so they survive a reload and can be shared. Components using this
 * read the URL and must sit inside <Suspense> (Cache Components).
 */
export function useUrlState() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const get = useCallback((key: string) => searchParams.get(key) ?? undefined, [searchParams])

  const getPage = useCallback(() => {
    const page = Number(searchParams.get("page") ?? "1")
    return Number.isInteger(page) && page > 0 ? page - 1 : 0
  }, [searchParams])

  const set = useCallback(
    (updates: Record<string, Value>, { resetPage = true }: { resetPage?: boolean } = {}) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === null || value === "" || value === false) params.delete(key)
        else params.set(key, String(value))
      }
      if (resetPage && !("page" in updates)) params.delete("page")
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  /** The API counts pages from 0; the URL shows them from 1. */
  const setPage = useCallback(
    (pageNumber: number) => {
      set({ page: pageNumber > 0 ? pageNumber + 1 : null }, { resetPage: false })
      window.scrollTo({ top: 0, behavior: "smooth" })
    },
    [set],
  )

  return useMemo(() => ({ get, set, getPage, setPage }), [get, set, getPage, setPage])
}
