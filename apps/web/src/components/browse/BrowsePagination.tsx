import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import {
  type BrowseFilters,
  pageCount,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import type { BrowsePage } from '@auctionhouse/api-client'

interface BrowsePaginationProps {
  filters: BrowseFilters
  page: BrowsePage
}

export function BrowsePagination({ filters, page }: BrowsePaginationProps) {
  const pages = pageCount(page.total, page.pageSize)
  if (pages <= 1) {
    return null
  }

  return (
    <nav
      aria-label="Pages of listings"
      className="mt-10 flex flex-wrap items-center justify-between gap-4"
    >
      {page.page > 1 ? (
        <Button asChild variant="outline" size="lg" className="h-11 px-4">
          <Link
            to="."
            search={toBrowseSearch({ ...filters, page: page.page - 1 })}
            rel="prev"
          >
            Previous page
          </Link>
        </Button>
      ) : (
        <span />
      )}
      <p className="text-sm text-muted-foreground tabular-nums">
        Page {page.page} of {pages}
      </p>
      {page.page < pages ? (
        <Button asChild variant="outline" size="lg" className="h-11 px-4">
          <Link
            to="."
            search={toBrowseSearch({ ...filters, page: page.page + 1 })}
            rel="next"
          >
            Next page
          </Link>
        </Button>
      ) : (
        <span />
      )}
    </nav>
  )
}
