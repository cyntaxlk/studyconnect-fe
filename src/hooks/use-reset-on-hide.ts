"use client"

import { useLayoutEffect } from "react"

/**
 * Closes transient UI (a dialog, a menu) when its page is hidden. With Cache Components, Next.js keeps recently visited
 * pages mounted but hidden, so without this a dialog would still be open on coming back.
 */
export function useResetOnHide(reset: () => void) {
  useLayoutEffect(() => {
    return () => reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run the cleanup on hide only
  }, [])
}
