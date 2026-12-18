import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { PagedResponse } from "@/lib/api/types"

/** Previous / next for a paged list (the API counts pages from 0). Hidden when everything fits on one page. */
export function Pager({
  page,
  onPageChange,
  isFetching,
}: {
  page: Pick<PagedResponse<unknown>, "pageNumber" | "pageSize" | "totalRecords"> | undefined
  onPageChange: (pageNumber: number) => void
  isFetching?: boolean
}) {
  if (!page) return null
  const pageCount = Math.max(1, Math.ceil(page.totalRecords / page.pageSize))
  if (pageCount <= 1) return null

  return (
    <nav className="flex items-center justify-between gap-4 pt-2" aria-label="Pagination">
      <p className="text-sm text-muted-foreground">
        Page {page.pageNumber + 1} of {pageCount}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page.pageNumber === 0 || isFetching}
          onClick={() => onPageChange(page.pageNumber - 1)}
        >
          <ChevronLeftIcon /> Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page.pageNumber + 1 >= pageCount || isFetching}
          onClick={() => onPageChange(page.pageNumber + 1)}
        >
          Next <ChevronRightIcon />
        </Button>
      </div>
    </nav>
  )
}
