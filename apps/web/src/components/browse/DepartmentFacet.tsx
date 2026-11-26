import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import {
  type BrowseFilters,
  describeTotal,
  NO_FILTERS,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import { ExpandToggle } from './ExpandToggle'
import type { DepartmentOption } from './facets'
import {
  FACET_COUNT_CLASS,
  FACET_LEGEND_CLASS,
  FACET_ROW_CLASS,
} from './filter-styles'
import { useExpandable } from './use-expandable'

interface DepartmentFacetProps {
  options: readonly DepartmentOption[]
  filters: BrowseFilters
}

function neverPinned(): boolean {
  return false
}

export function DepartmentFacet({ options, filters }: DepartmentFacetProps) {
  const headingId = useId()
  const carried = toBrowseSearch({
    ...NO_FILTERS,
    query: filters.query,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  })
  const listId = `${headingId}-list`
  const { visible, isCollapsible, isExpanded, toggle } = useExpandable(
    options,
    neverPinned,
  )

  return (
    <nav aria-labelledby={headingId} className="flex flex-col">
      <h2 id={headingId} className={FACET_LEGEND_CLASS}>
        Department
      </h2>
      <ul id={listId}>
        {visible.map((option) => (
          <li key={option.id}>
            <Link
              to={ROUTES.category}
              params={{ _splat: option.id }}
              search={carried}
              className={cn(
                FACET_ROW_CLASS,
                'group/department flex items-center justify-between gap-3 rounded-sm type-ui',
              )}
            >
              <span className="min-w-0 break-words underline-offset-4 group-hover/department:underline">
                {option.name}
              </span>
              {option.count === null ? null : (
                <span className={FACET_COUNT_CLASS}>
                  <span aria-hidden="true">{option.count}</span>
                  <span className="sr-only">
                    {describeTotal(option.count)}
                  </span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      {isCollapsible ? (
        <ExpandToggle
          isExpanded={isExpanded}
          total={options.length}
          controls={listId}
          onToggle={toggle}
        />
      ) : null}
    </nav>
  )
}
