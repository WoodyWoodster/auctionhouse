import { useId } from 'react'
import { Label } from '#/components/ui/label'
import {
  NativeSelect,
  NativeSelectOption,
} from '#/components/ui/native-select'
import {
  type BrowseFilters,
  type ListingSort,
  onFirstPage,
  SORT_LABEL,
  sortChoices,
} from '#/lib/marketplace/browse'

interface SortSelectProps {
  filters: BrowseFilters
  current: ListingSort
  onApply: (filters: BrowseFilters) => void
}

export function SortSelect({ filters, current, onApply }: SortSelectProps) {
  const id = useId()
  const choices = sortChoices(filters)

  function change(value: string) {
    const sort = choices.find((choice) => choice === value)
    if (sort !== undefined) {
      onApply(onFirstPage({ ...filters, sort }))
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id} className="font-normal whitespace-nowrap">
        Sort by
      </Label>
      <NativeSelect
        id={id}
        value={current}
        onChange={(event) => change(event.target.value)}
        className="[&>select]:h-11 [&>select]:bg-card [&>select]:pl-3 [&>select]:text-base md:[&>select]:text-sm"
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
