import { useId } from 'react'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { describeTotal } from '@auctionhouse/api-client'

export interface FilterOption {
  value: string
  label: string
  count: number | null
}

interface FilterCheckboxGroupProps {
  legend: string
  name: string
  options: readonly FilterOption[]
  selected: readonly string[]
  onToggle: (value: string) => void
}

export function FilterCheckboxGroup({
  legend,
  name,
  options,
  selected,
  onToggle,
}: FilterCheckboxGroupProps) {
  const id = useId()

  return (
    <FieldSet className="gap-1">
      <FieldLegend variant="label">{legend}</FieldLegend>
      {options.map((option, index) => (
        <Field
          key={option.value}
          orientation="horizontal"
          className="min-h-9 gap-3"
        >
          <Checkbox
            id={`${id}-${index}`}
            name={name}
            value={option.value}
            checked={selected.includes(option.value)}
            onCheckedChange={() => onToggle(option.value)}
            className="size-5 bg-card"
          />
          <FieldLabel
            htmlFor={`${id}-${index}`}
            className="flex-1 justify-between py-2 font-normal"
          >
            <span>{option.label}</span>
            {option.count === null ? null : (
              <span className="text-muted-foreground tabular-nums">
                <span aria-hidden="true">{option.count}</span>
                <span className="sr-only">{describeTotal(option.count)}</span>
              </span>
            )}
          </FieldLabel>
        </Field>
      ))}
    </FieldSet>
  )
}
