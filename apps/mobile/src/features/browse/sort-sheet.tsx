import {
  type BrowseFilters,
  type ListingSort,
  onFirstPage,
  SORT_LABEL,
  sortChoices,
} from '@auctionhouse/api-client'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import { Sheet, SheetLayout } from './sheet'

interface SortSheetProps {
  visible: boolean
  filters: BrowseFilters
  current: ListingSort | null
  onApply: (filters: BrowseFilters) => void
  onClose: () => void
}

export function SortSheet({
  visible,
  filters,
  current,
  onApply,
  onClose,
}: SortSheetProps) {
  const choices = sortChoices(filters)

  function choose(value: string) {
    const sort = choices.find((choice) => choice === value)
    if (sort !== undefined) {
      onApply(onFirstPage({ ...filters, sort }))
    }
  }

  return (
    <Sheet visible={visible} onClose={onClose}>
      <SheetLayout title="Sort" onClose={onClose}>
        <ChoiceList
          label="Sort by"
          mode={CHOICE_MODE.single}
          choices={choices.map((sort) => ({
            value: sort,
            label: SORT_LABEL[sort],
          }))}
          selected={current === null ? [] : [current]}
          onToggle={choose}
        />
      </SheetLayout>
    </Sheet>
  )
}
