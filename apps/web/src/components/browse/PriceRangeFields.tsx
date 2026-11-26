import { useId } from 'react'
import { Button } from '#/components/ui/button'
import { FieldLegend, FieldSet } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { BROWSE_PARAM } from '@auctionhouse/api-client'
import { FACET_LEGEND_CLASS } from './filter-styles'

interface PriceRangeFieldsProps {
  minPrice: string
  maxPrice: string
  onMinPriceChange: (value: string) => void
  onMaxPriceChange: (value: string) => void
}

const INPUT_CLASS = 'tabular-nums'

export function PriceRangeFields({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
}: PriceRangeFieldsProps) {
  const id = useId()
  const hintId = `${id}-hint`

  return (
    <div>
      <FieldSet className="gap-0">
        <FieldLegend variant="label" className={FACET_LEGEND_CLASS}>
          Price
        </FieldLegend>
        <div className="mt-1 flex items-center gap-2">
          <Label htmlFor={`${id}-min`} className="sr-only">
            Lowest price
          </Label>
          <Input
            id={`${id}-min`}
            name={BROWSE_PARAM.minPrice}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="$ Min"
            value={minPrice}
            onChange={(event) => onMinPriceChange(event.target.value)}
            aria-describedby={hintId}
            className={INPUT_CLASS}
          />
          <span aria-hidden="true" className="type-ui text-muted-foreground">
            to
          </span>
          <Label htmlFor={`${id}-max`} className="sr-only">
            Highest price
          </Label>
          <Input
            id={`${id}-max`}
            name={BROWSE_PARAM.maxPrice}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="$ Max"
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(event.target.value)}
            aria-describedby={hintId}
            className={INPUT_CLASS}
          />
        </div>
        <p id={hintId} className="sr-only">
          US dollars, like 50 or 49.99.
        </p>
        <Button
          type="submit"
          variant="outline"
          className="mt-3 hidden self-start lg:inline-flex"
        >
          Apply price
        </Button>
      </FieldSet>
    </div>
  )
}
