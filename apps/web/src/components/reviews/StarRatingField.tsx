import { StarIcon } from 'lucide-react'
import { RadioGroup } from 'radix-ui'
import { useId } from 'react'
import { FieldError, FieldLegend, FieldSet } from '#/components/ui/field'
import { fieldNameProps } from '#/lib/forms/focus-field'
import { RATINGS, ratingLabel } from '#/lib/marketplace/reviews'
import { cn } from '#/lib/utils'

const ASCENDING_RATINGS = [...RATINGS].sort((a, b) => a - b)
const NO_RATING_HINT = `Choose ${ASCENDING_RATINGS[0]} to ${ASCENDING_RATINGS.at(-1)} stars`

interface StarRatingFieldProps {
  legend: string
  name: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error?: string
}

export function StarRatingField({
  legend,
  name,
  value,
  onChange,
  disabled,
  error,
}: StarRatingFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hasError = error !== undefined
  const selected = value === '' ? null : Number(value)

  return (
    <FieldSet
      data-invalid={hasError}
      className="gap-1"
      {...fieldNameProps(name)}
    >
      <FieldLegend variant="label" className="mb-0">
        {legend}
      </FieldLegend>
      <div className="flex flex-wrap items-center gap-x-3">
        <RadioGroup.Root
          name={name}
          value={value}
          onValueChange={onChange}
          orientation="horizontal"
          disabled={disabled}
          required
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className="-ml-2 flex"
        >
          {ASCENDING_RATINGS.map((rating) => (
            <RadioGroup.Item
              key={rating}
              value={String(rating)}
              aria-label={ratingLabel(rating)}
              className="flex size-11 items-center justify-center rounded-md text-control transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              <StarIcon
                aria-hidden="true"
                strokeWidth={1.5}
                className={cn(
                  'size-7',
                  selected !== null &&
                    rating <= selected &&
                    'fill-star text-star',
                )}
              />
            </RadioGroup.Item>
          ))}
        </RadioGroup.Root>
        <p aria-hidden="true" className="type-ui text-muted-foreground">
          {selected === null ? NO_RATING_HINT : ratingLabel(selected)}
        </p>
      </div>
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </FieldSet>
  )
}
