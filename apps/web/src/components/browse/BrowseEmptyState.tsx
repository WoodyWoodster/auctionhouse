import { Link } from '@tanstack/react-router'
import { Button } from '#/components/ui/button'
import {
  type BrowseFilters,
  countNarrowingFilters,
  hasCriteria,
  NO_FILTERS,
  queryOnly,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'

interface BrowseEmptyStateProps {
  filters: BrowseFilters
  scopeName: string | null
}

function explain(filters: BrowseFilters, scopeName: string | null): string {
  const place = scopeName === null ? '' : ` in ${scopeName}`
  if (filters.query !== '' && countNarrowingFilters(filters) > 0) {
    return `Nothing${place} matches "${filters.query}" with these filters. Remove a filter, or check the spelling.`
  }
  if (filters.query !== '') {
    return `Nothing${place} matches "${filters.query}". Check the spelling, or try a shorter or more general word.`
  }
  if (hasCriteria(filters)) {
    return `Nothing${place} matches these filters. Remove one to see more.`
  }
  return `Nothing is listed${place} yet.`
}

export function BrowseEmptyState({ filters, scopeName }: BrowseEmptyStateProps) {
  const filtered = hasCriteria(filters)

  return (
    <div className="rounded-2xl border border-dashed border-border-strong p-6 sm:p-10">
      <h2 className="font-display text-xl font-bold tracking-tight">No listings to show</h2>
      <p className="mt-2 max-w-prose text-muted-foreground">{explain(filters, scopeName)}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        {filtered ? (
          <Button asChild size="lg" className="h-11 px-4">
            <Link to="." search={toBrowseSearch(NO_FILTERS)}>
              Clear search and filters
            </Link>
          </Button>
        ) : (
          <Button asChild size="lg" className="h-11 px-4">
            <Link to={ROUTES.sell}>List an item</Link>
          </Button>
        )}
        {filters.query !== '' && scopeName !== null ? (
          <Button asChild variant="outline" size="lg" className="h-11 px-4">
            <Link to={ROUTES.search} search={queryOnly(filters.query)}>
              Search everything for "{filters.query}"
            </Link>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
