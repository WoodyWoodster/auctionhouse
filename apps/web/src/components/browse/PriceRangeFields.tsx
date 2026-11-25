import { useId } from 'react'
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { BROWSE_PARAM } from '@auctionhouse/api-client'

interface PriceRangeFieldsProps {
  minPrice: string
  maxPrice: string
  onMinPriceChange: (value: string) => void
  onMaxPriceChange: (value: string) => void
}

const INPUT_CLASS = 'h-11 px-3 tabular-nums'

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
      <FieldSet className="gap-2">
        <FieldLegend variant="label" className="font-semibold">
          Price
        </FieldLegend>
        <div className="grid grid-cols-2 gap-3">
          <Field>
            <FieldLabel htmlFor={`${id}-min`} className="font-normal">
              From
            </FieldLabel>
            <Input
              id={`${id}-min`}
              name={BROWSE_PARAM.minPrice}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={minPrice}
              onChange={(event) => onMinPriceChange(event.target.value)}
              aria-describedby={hintId}
              className={INPUT_CLASS}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-max`} className="font-normal">
              To
            </FieldLabel>
            <Input
              id={`${id}-max`}
              name={BROWSE_PARAM.maxPrice}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(event.target.value)}
              aria-describedby={hintId}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <FieldDescription id={hintId}>
          US dollars, like 50 or 49.99.
        </FieldDescription>
      </FieldSet>
    </div>
  )
}
