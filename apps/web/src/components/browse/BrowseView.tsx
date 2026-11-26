import type { ReactNode } from 'react'
import type {
  BrowseFilters,
  BrowsePage,
  GradedListing,
  NavVertical,
} from '@auctionhouse/api-client'
import { SECTION_SPACING_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { appliedFilters, withoutAppliedFilters } from './applied-filters'
import { BrowseDepartments } from './BrowseDepartments'
import { BrowseFiltersForm } from './BrowseFiltersForm'
import { BrowseHeader } from './BrowseHeader'
import { BrowseResults } from './BrowseResults'
import { BrowseSuggestions } from './BrowseSuggestions'
import { BrowseToolbar } from './BrowseToolbar'
import { type BrowseFacets, showsControls } from './facets'
import { FilterSheet } from './FilterSheet'
import { SortSelect } from './SortSelect'
import { SortSheet } from './SortSheet'

interface BrowseViewProps {
  title: string
  breadcrumb?: ReactNode
  subnav?: ReactNode
  filters: BrowseFilters
  onApply: (filters: BrowseFilters) => void
  page: BrowsePage
  facets: BrowseFacets
  searchLabel: string | null
  scopeName: string | null
  departments: readonly NavVertical[]
  suggestions: readonly GradedListing[]
}

export function BrowseView({
  title,
  breadcrumb,
  subnav,
  filters,
  onApply,
  page,
  facets,
  searchLabel,
  scopeName,
  departments,
  suggestions,
}: BrowseViewProps) {
  const hasControls = showsControls(filters, page.total)
  const includesQuery = scopeName !== null
  const applied = appliedFilters({ filters, facets, includesQuery })
  const cleared = withoutAppliedFilters(filters, includesQuery)
  const isEmpty = page.total === 0
  const hasSort = hasControls && page.total > 1

  return (
    <>
      <BrowseHeader
        title={title}
        total={page.total}
        totalClassName={hasControls ? 'hidden lg:block' : undefined}
        breadcrumb={breadcrumb}
        sort={
          hasSort ? (
            <SortSelect
              filters={filters}
              current={page.sort}
              onApply={onApply}
              className="hidden lg:flex"
            />
          ) : null
        }
      >
        {subnav}
      </BrowseHeader>
      {hasControls ? (
        <BrowseToolbar total={page.total}>
          <FilterSheet
            filters={filters}
            onApply={onApply}
            facets={facets}
            searchLabel={searchLabel}
            total={page.total}
            activeCount={applied.length}
            cleared={cleared}
          />
          {hasSort ? (
            <SortSheet
              filters={filters}
              current={page.sort}
              onApply={onApply}
            />
          ) : null}
        </BrowseToolbar>
      ) : null}
      <div
        className={cn(
          'mt-4 lg:mt-5',
          hasControls &&
            'lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:items-start lg:gap-x-8',
        )}
      >
        {hasControls ? (
          <aside aria-label="Filters" className="hidden lg:block">
            <BrowseFiltersForm
              filters={filters}
              onApply={onApply}
              facets={facets}
              searchLabel={searchLabel}
            />
          </aside>
        ) : null}
        <BrowseResults
          filters={filters}
          page={page}
          scopeName={scopeName}
          applied={applied}
          cleared={cleared}
          columns={hasControls ? 'browse' : 'wide'}
        />
      </div>
      {isEmpty ? (
        <div className={cn(SECTION_SPACING_CLASS, 'flex flex-col gap-8 sm:gap-12')}>
          <BrowseDepartments departments={departments} />
          <BrowseSuggestions listings={suggestions} />
        </div>
      ) : null}
    </>
  )
}
