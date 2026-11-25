import { Link } from '@tanstack/react-router'
import { type FormEvent, useId } from 'react'
import { Button } from '#/components/ui/button'
import { Field, FieldLabel } from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import {
  ATTRIBUTE_PARAM_PREFIX,
  BROWSE_LIMITS,
  BROWSE_PARAM,
  type BrowseFilters,
  hasCriteria,
  NO_FILTERS,
  toBrowseSearch,
  toggleValue,
} from '@auctionhouse/api-client'
import type { ConditionGrade, FilterGroup } from '@auctionhouse/api-client'
import { useFilterDraft } from '#/lib/marketplace/use-filter-draft'
import { FilterCheckboxGroup } from './FilterCheckboxGroup'
import { PriceRangeFields } from './PriceRangeFields'

const CLEAR_LINK_CLASS =
  'inline-flex min-h-11 items-center rounded-sm text-sm font-medium underline underline-offset-4'

interface BrowseFiltersFormProps {
  filters: BrowseFilters
  onApply: (filters: BrowseFilters) => void
  searchLabel: string
  grades: readonly ConditionGrade[]
  groups: readonly FilterGroup[]
}

function optionLabel(value: string, unit: string | null): string {
  return unit === null ? value : `${value} ${unit}`
}

export function BrowseFiltersForm({
  filters,
  onApply,
  searchLabel,
  grades,
  groups,
}: BrowseFiltersFormProps) {
  const searchId = useId()
  const { draft, edit, apply } = useFilterDraft(filters, onApply)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    apply(draft)
  }

  function toggleAttribute(key: string, value: string) {
    apply({
      ...draft,
      attributes: {
        ...draft.attributes,
        [key]: toggleValue(draft.attributes[key] ?? [], value),
      },
    })
  }

  return (
    <form
      method="get"
      onSubmit={submit}
      aria-label="Filter listings"
      className="flex flex-col gap-5 divide-y *:not-first:pt-5"
    >
      <Field>
        <FieldLabel htmlFor={searchId}>{searchLabel}</FieldLabel>
        <Input
          id={searchId}
          name={BROWSE_PARAM.query}
          type="search"
          autoComplete="off"
          maxLength={BROWSE_LIMITS.queryMaxLength}
          value={draft.query}
          onChange={(event) => edit({ ...draft, query: event.target.value })}
          className="h-11 px-3"
        />
      </Field>
      {grades.length === 0 ? null : (
        <FilterCheckboxGroup
          legend="Condition"
          name={BROWSE_PARAM.grade}
          options={grades.map((grade) => ({
            value: grade.id,
            label: grade.label,
            count: null,
          }))}
          selected={draft.grades}
          onToggle={(value) =>
            apply({ ...draft, grades: toggleValue(draft.grades, value) })
          }
        />
      )}
      {groups.map((group) => (
        <FilterCheckboxGroup
          key={group.key}
          legend={group.label}
          name={`${ATTRIBUTE_PARAM_PREFIX}${group.key}`}
          options={group.options.map((option) => ({
            value: option.value,
            label: optionLabel(option.value, group.unit),
            count: option.count,
          }))}
          selected={draft.attributes[group.key] ?? []}
          onToggle={(value) => toggleAttribute(group.key, value)}
        />
      ))}
      <PriceRangeFields
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        onMinPriceChange={(minPrice) => edit({ ...draft, minPrice })}
        onMaxPriceChange={(maxPrice) => edit({ ...draft, maxPrice })}
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Button type="submit" variant="outline" size="lg" className="h-11 px-5">
          Show results
        </Button>
        {hasCriteria(filters) ? (
          <Link
            to="."
            search={toBrowseSearch({ ...NO_FILTERS, sort: filters.sort })}
            className={CLEAR_LINK_CLASS}
          >
            Clear search and filters
          </Link>
        ) : null}
      </div>
    </form>
  )
}
