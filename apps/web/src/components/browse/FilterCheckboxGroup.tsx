import { useId } from 'react'
import { Checkbox } from '#/components/ui/checkbox'
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { describeTotal } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { ExpandToggle } from './ExpandToggle'
import {
  FACET_COUNT_CLASS,
  FACET_LEGEND_CLASS,
  FACET_ROW_CLASS,
} from './filter-styles'
import { useExpandable } from './use-expandable'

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
  const listId = `${id}-options`
  const { visible, isCollapsible, isExpanded, toggle } = useExpandable(
    options,
    (option) => selected.includes(option.value),
  )

  return (
    <div className="flex flex-col">
      <FieldSet id={listId} className="gap-0">
        <FieldLegend variant="label" className={FACET_LEGEND_CLASS}>
          {legend}
        </FieldLegend>
        {visible.map((option, index) => {
          const optionId = `${id}-${index}`
          return (
            <Field
              key={option.value}
              orientation="horizontal"
              className={cn(FACET_ROW_CLASS, 'gap-3')}
            >
              <Checkbox
                id={optionId}
                name={name}
                value={option.value}
                checked={selected.includes(option.value)}
                onCheckedChange={() => onToggle(option.value)}
              />
              <FieldLabel
                htmlFor={optionId}
                className="flex-1 items-baseline justify-between py-2 type-ui font-normal"
              >
                <span className="min-w-0 break-words">{option.label}</span>
                {option.count === null ? null : (
                  <span className={FACET_COUNT_CLASS}>
                    <span aria-hidden="true">{option.count}</span>
                    <span className="sr-only">
                      {describeTotal(option.count)}
                    </span>
                  </span>
                )}
              </FieldLabel>
            </Field>
          )
        })}
      </FieldSet>
      {isCollapsible ? (
        <ExpandToggle
          isExpanded={isExpanded}
          total={options.length}
          controls={listId}
          onToggle={toggle}
        />
      ) : null}
    </div>
  )
}
