import { Link } from '@tanstack/react-router'
import { XIcon } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { type BrowseFilters, toBrowseSearch } from '@auctionhouse/api-client'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import type { AppliedFilter } from './applied-filters'

interface AppliedFiltersProps {
  applied: readonly AppliedFilter[]
  cleared: BrowseFilters
  className?: string
}

export function AppliedFilters({
  applied,
  cleared,
  className,
}: AppliedFiltersProps) {
  if (applied.length === 0) {
    return null
  }

  return (
    <div
      className={cn(
        'scrollbar-none -mx-4 flex items-center gap-x-4 gap-y-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:p-0',
        className,
      )}
    >
      <ul aria-label="Filters in use" className="flex gap-2 lg:flex-wrap">
        {applied.map((filter) => (
          <li key={filter.key} className="shrink-0">
            <Button asChild variant="secondary" size="sm">
              <Link
                to="."
                search={toBrowseSearch(filter.without)}
                resetScroll={false}
              >
                <span className="sr-only">Remove filter: </span>
                {filter.label}
                <XIcon aria-hidden="true" strokeWidth={1.5} />
              </Link>
            </Button>
          </li>
        ))}
      </ul>
      {applied.length > 1 ? (
        <Link
          to="."
          search={toBrowseSearch(cleared)}
          resetScroll={false}
          className={cn(TEXT_LINK_CLASS, 'shrink-0 type-ui')}
        >
          Clear all
        </Link>
      ) : null}
    </div>
  )
}
