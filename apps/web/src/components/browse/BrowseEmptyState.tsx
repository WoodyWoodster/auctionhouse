import { Link } from '@tanstack/react-router'
import { EmptyState } from '#/components/site/EmptyState'
import { Button } from '#/components/ui/button'
import {
  type BrowseFilters,
  countNarrowingFilters,
  NO_FILTERS,
  queryOnly,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { withoutNarrowingFilters } from './applied-filters'

interface BrowseEmptyStateProps {
  filters: BrowseFilters
  scopeName: string | null
}

interface EmptyCopy {
  title: string
  body: string
}

function describe(
  filters: BrowseFilters,
  scopeName: string | null,
  isNarrowed: boolean,
): EmptyCopy {
  const place = scopeName === null ? '' : ` in ${scopeName}`
  if (filters.query !== '' && isNarrowed) {
    return {
      title: `No results for "${filters.query}"${place} with these filters`,
      body: 'Remove a filter to see more, or check the spelling.',
    }
  }
  if (filters.query !== '') {
    return {
      title:
        scopeName === null
          ? 'Try a different search'
          : `No results for "${filters.query}"${place}`,
      body: 'Check the spelling or try a broader word.',
    }
  }
  if (isNarrowed) {
    return {
      title: `No listings${place} match these filters`,
      body: 'Remove a filter to see more.',
    }
  }
  return {
    title: `No listings${place} yet`,
    body: 'List an item and it will be the first thing buyers see here.',
  }
}

export function BrowseEmptyState({ filters, scopeName }: BrowseEmptyStateProps) {
  const isNarrowed = countNarrowingFilters(filters) > 0
  const hasQuery = filters.query !== ''
  const { title, body } = describe(filters, scopeName, isNarrowed)
  const showsBrowseAll =
    scopeName === null ? hasQuery : !hasQuery && !isNarrowed

  return (
    <EmptyState
      title={title}
      titleAs="h2"
      actions={
        <>
          {isNarrowed ? (
            <Button asChild>
              <Link
                to="."
                search={toBrowseSearch(withoutNarrowingFilters(filters))}
                resetScroll={false}
              >
                Clear filters
              </Link>
            </Button>
          ) : null}
          {hasQuery && scopeName !== null ? (
            <>
              <Button asChild variant={isNarrowed ? 'outline' : 'default'}>
                <Link to={ROUTES.search} search={queryOnly(filters.query)}>
                  Search all departments
                </Link>
              </Button>
              {isNarrowed ? null : (
                <Button asChild variant="outline">
                  <Link to="." search={toBrowseSearch(NO_FILTERS)}>
                    See everything in {scopeName}
                  </Link>
                </Button>
              )}
            </>
          ) : null}
          {showsBrowseAll ? (
            <Button asChild variant={isNarrowed ? 'outline' : 'default'}>
              <Link to={ROUTES.search}>Browse all listings</Link>
            </Button>
          ) : null}
          {hasQuery || isNarrowed ? null : (
            <Button asChild variant={showsBrowseAll ? 'outline' : 'default'}>
              <Link to={ROUTES.sell}>List an item</Link>
            </Button>
          )}
        </>
      }
    >
      {body}
    </EmptyState>
  )
}
