import { ArrowDownUpIcon } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '#/components/ui/button'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import {
  type BrowseFilters,
  type ListingSort,
  SORT_LABEL,
} from '@auctionhouse/api-client'
import { BottomSheet } from './BottomSheet'
import { useSort } from './use-sort'

interface SortSheetProps {
  filters: BrowseFilters
  current: ListingSort
  onApply: (filters: BrowseFilters) => void
  className?: string
}

export function SortSheet({
  filters,
  current,
  onApply,
  className,
}: SortSheetProps) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const { choices, change } = useSort(filters, onApply)

  function choose(value: string) {
    if (change(value) !== null) {
      setIsOpen(false)
    }
  }

  return (
    <BottomSheet
      title="Sort by"
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button type="button" variant="outline" className={className}>
          <ArrowDownUpIcon aria-hidden="true" strokeWidth={1.5} />
          Sort
        </Button>
      }
    >
      <RadioGroup
        value={current}
        onValueChange={choose}
        aria-label="Sort by"
        className="gap-0"
      >
        {choices.map((choice) => (
          <label
            key={choice}
            htmlFor={`${id}-${choice}`}
            className="flex min-h-12 items-center gap-3 type-body"
          >
            <RadioGroupItem id={`${id}-${choice}`} value={choice} />
            {SORT_LABEL[choice]}
          </label>
        ))}
      </RadioGroup>
    </BottomSheet>
  )
}
