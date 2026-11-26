import { type FormEvent, useId } from 'react'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import {
  ATTRIBUTE_PARAM_PREFIX,
  BROWSE_LIMITS,
  BROWSE_PARAM,
  type BrowseFilters,
  toggleValue,
} from '@auctionhouse/api-client'
import { useFilterDraft } from '#/lib/marketplace/use-filter-draft'
import { DepartmentFacet } from './DepartmentFacet'
import type { BrowseFacets } from './facets'
import { FilterCheckboxGroup } from './FilterCheckboxGroup'
import { FACET_LEGEND_CLASS } from './filter-styles'
import { PriceRangeFields } from './PriceRangeFields'

interface BrowseFiltersFormProps {
  id?: string
  filters: BrowseFilters
  onApply: (filters: BrowseFilters) => void
  onSubmitted?: () => void
  facets: BrowseFacets
  searchLabel: string | null
}

function optionLabel(value: string, unit: string | null): string {
  return unit === null ? value : `${value} ${unit}`
}

export function BrowseFiltersForm({
  id,
  filters,
  onApply,
  onSubmitted,
  facets,
  searchLabel,
}: BrowseFiltersFormProps) {
  const searchId = useId()
  const { draft, edit, apply } = useFilterDraft(filters, onApply)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    apply(draft)
    onSubmitted?.()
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
      id={id}
      method="get"
      onSubmit={submit}
      aria-label="Filter listings"
      className="flex flex-col divide-y *:py-5 *:first:pt-0 *:last:pb-0"
    >
      {searchLabel === null ? null : (
        <div className="flex flex-col">
          <Label htmlFor={searchId} className={FACET_LEGEND_CLASS}>
            {searchLabel}
          </Label>
          <Input
            id={searchId}
            name={BROWSE_PARAM.query}
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            maxLength={BROWSE_LIMITS.queryMaxLength}
            value={draft.query}
            onChange={(event) => edit({ ...draft, query: event.target.value })}
            className="mt-1"
          />
        </div>
      )}
      {facets.departments.length === 0 ? null : (
        <DepartmentFacet options={facets.departments} filters={filters} />
      )}
      {facets.grades.length === 0 ? null : (
        <FilterCheckboxGroup
          legend="Condition"
          name={BROWSE_PARAM.grade}
          options={facets.grades.map((grade) => ({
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
      <PriceRangeFields
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        onMinPriceChange={(minPrice) => edit({ ...draft, minPrice })}
        onMaxPriceChange={(maxPrice) => edit({ ...draft, maxPrice })}
      />
      {facets.groups.map((group) => (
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
    </form>
  )
}
