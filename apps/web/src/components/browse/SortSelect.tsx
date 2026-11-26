import { useId } from 'react'
import { Label } from '#/components/ui/label'
import {
  NativeSelect,
  NativeSelectOption,
} from '#/components/ui/native-select'
import {
  type BrowseFilters,
  type ListingSort,
  SORT_LABEL,
} from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { useSort } from './use-sort'

interface SortSelectProps {
  filters: BrowseFilters
  current: ListingSort
  onApply: (filters: BrowseFilters) => void
  className?: string
}

export function SortSelect({
  filters,
  current,
  onApply,
  className,
}: SortSelectProps) {
  const id = useId()
  const { choices, change } = useSort(filters, onApply)

  return (
    <div className={cn('flex shrink-0 items-center gap-2', className)}>
      <Label
        htmlFor={id}
        className="font-normal whitespace-nowrap text-muted-foreground"
      >
        Sort by
      </Label>
      <NativeSelect
        id={id}
        value={current}
        onChange={(event) => change(event.target.value)}
        size="sm"
      >
        {choices.map((choice) => (
          <NativeSelectOption key={choice} value={choice}>
            {SORT_LABEL[choice]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
