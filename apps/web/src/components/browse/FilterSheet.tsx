import { Link } from '@tanstack/react-router'
import { SlidersHorizontalIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  type BrowseFilters,
  describeTotal,
  toBrowseSearch,
} from '@auctionhouse/api-client'
import { BottomSheet } from './BottomSheet'
import { BrowseFiltersForm } from './BrowseFiltersForm'
import type { BrowseFacets } from './facets'

interface FilterSheetProps {
  filters: BrowseFilters
  onApply: (filters: BrowseFilters) => void
  facets: BrowseFacets
  searchLabel: string | null
  total: number
  activeCount: number
  cleared: BrowseFilters
}

export function FilterSheet({
  filters,
  onApply,
  facets,
  searchLabel,
  total,
  activeCount,
  cleared,
}: FilterSheetProps) {
  const formId = useId()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <BottomSheet
      title="Filters"
      tall
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button type="button" variant="outline">
          <SlidersHorizontalIcon aria-hidden="true" strokeWidth={1.5} />
          {activeCount === 0 ? 'Filter' : `Filter (${activeCount})`}
        </Button>
      }
      footer={
        <div className="flex items-center gap-3">
          {activeCount === 0 ? null : (
            <Button asChild variant="ghost" size="lg">
              <Link
                to="."
                search={toBrowseSearch(cleared)}
                resetScroll={false}
              >
                Clear all
              </Link>
            </Button>
          )}
          <Button type="submit" form={formId} size="lg" className="flex-1">
            Show {describeTotal(total)}
          </Button>
        </div>
      }
    >
      <BrowseFiltersForm
        id={formId}
        filters={filters}
        onApply={onApply}
        onSubmitted={() => setIsOpen(false)}
        facets={facets}
        searchLabel={searchLabel}
      />
    </BottomSheet>
  )
}
