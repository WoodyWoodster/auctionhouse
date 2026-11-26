import { Link } from '@tanstack/react-router'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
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
      className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-t pt-6 sm:mt-12"
    >
      <div>
        {page.page > 1 ? (
          <Button asChild variant="outline">
            <Link
              to="."
              search={toBrowseSearch({ ...filters, page: page.page - 1 })}
              rel="prev"
            >
              <ChevronLeftIcon aria-hidden="true" strokeWidth={1.5} />
              Previous
              <span className="sr-only"> page</span>
            </Link>
          </Button>
        ) : null}
      </div>
      <p className="type-ui text-muted-foreground tabular-nums">
        Page {page.page} of {pages}
      </p>
      <div className="flex justify-end">
        {page.page < pages ? (
          <Button asChild variant="outline">
            <Link
              to="."
              search={toBrowseSearch({ ...filters, page: page.page + 1 })}
              rel="next"
            >
              Next
              <span className="sr-only"> page</span>
              <ChevronRightIcon aria-hidden="true" strokeWidth={1.5} />
            </Link>
          </Button>
        ) : null}
      </div>
    </nav>
  )
}
