import {
  type BrowseFilters,
  countNarrowingFilters,
} from '@auctionhouse/api-client'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/screen-state'
import { emptyCopy } from './browse-facets'

interface BrowseEmptyProps {
  filters: BrowseFilters
  fallbackTitle: string
  onClearFilters: () => void
}

export function BrowseEmpty({
  filters,
  fallbackTitle,
  onClearFilters,
}: BrowseEmptyProps) {
  const { title, message } = emptyCopy(filters, fallbackTitle)
  return (
    <EmptyState
      title={title}
      {...(message === undefined ? {} : { message })}
      {...(countNarrowingFilters(filters) === 0
        ? {}
        : { action: <Button label="Clear filters" onPress={onClearFilters} /> })}
    />
  )
}
