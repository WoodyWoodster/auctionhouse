import { SlidersHorizontalIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  type BrowseFilters,
  countNarrowingFilters,
} from '@auctionhouse/api-client'
import type {
  BrowsePage,
  ConditionGrade,
  FilterGroup,
} from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { BrowseFiltersForm } from './BrowseFiltersForm'
import { BrowseResults } from './BrowseResults'

interface BrowseViewProps {
  filters: BrowseFilters
  onApply: (filters: BrowseFilters) => void
  page: BrowsePage
  searchLabel: string
  scopeName: string | null
  grades: readonly ConditionGrade[]
  groups: readonly FilterGroup[]
}

function toggleLabel(isOpen: boolean, activeCount: number): string {
  const action = isOpen ? 'Hide filters' : 'Show filters'
  return activeCount === 0 ? action : `${action} (${activeCount} on)`
}

export function BrowseView({
  filters,
  onApply,
  page,
  searchLabel,
  scopeName,
  grades,
  groups,
}: BrowseViewProps) {
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-x-10">
      <aside aria-label="Search and filters">
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((current) => !current)}
          className="h-11 w-full px-4 lg:hidden"
        >
          <SlidersHorizontalIcon aria-hidden="true" />
          {toggleLabel(isOpen, countNarrowingFilters(filters))}
        </Button>
        <div
          id={panelId}
          className={cn(
            'mt-4 rounded-2xl border bg-card p-5 shadow-control lg:mt-0 lg:block',
            !isOpen && 'hidden',
          )}
        >
          <BrowseFiltersForm
            filters={filters}
            onApply={onApply}
            searchLabel={searchLabel}
            grades={grades}
            groups={groups}
          />
        </div>
      </aside>
      <BrowseResults
        filters={filters}
        page={page}
        scopeName={scopeName}
        onApply={onApply}
      />
    </div>
  )
}
