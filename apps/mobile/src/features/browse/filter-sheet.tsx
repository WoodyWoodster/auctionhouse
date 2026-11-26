import {
  type BrowseFilters,
  type CatalogueAttribute,
  type ConditionGrade,
  countNarrowingFilters,
  describeTotal,
  formatAttributeValue,
  toggleValue,
  type Vertical,
} from '@auctionhouse/api-client'
import { useMemo, useState } from 'react'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import {
  departmentOptions,
  usefulGrades,
  withoutNarrowingFilters,
} from './browse-facets'
import {
  type BrowseScope,
  toFilterGroups,
  validatePriceRange,
} from './browse-query'
import { DepartmentFacet } from './department-facet'
import { PriceFields } from './price-fields'
import { useBrowse } from './queries'
import { Sheet, SheetLayout } from './sheet'
import { useSettled } from './use-settled'

const PREVIEW_DELAY_MS = 300
const SHOW_RESULTS = 'Show results'

interface FilterSheetProps {
  visible: boolean
  scope: BrowseScope
  filters: BrowseFilters
  grades: readonly ConditionGrade[]
  definitions: readonly CatalogueAttribute[]
  departments: readonly Vertical[]
  onDepartment: (verticalId: string, filters: BrowseFilters) => void
  onApply: (filters: BrowseFilters) => void
  onClose: () => void
}

export function FilterSheet(props: FilterSheetProps) {
  return (
    <Sheet visible={props.visible} onClose={props.onClose}>
      <FilterForm {...props} />
    </Sheet>
  )
}

function FilterForm({
  scope,
  filters,
  grades,
  definitions,
  departments,
  onDepartment,
  onApply,
  onClose,
}: FilterSheetProps) {
  const [draft, setDraft] = useState(filters)
  const [error, setError] = useState<string | null>(null)
  const settled = useSettled(draft, PREVIEW_DELAY_MS)
  const canPreview = validatePriceRange(settled) === null
  const preview = useBrowse(scope, settled, canPreview)
  const result = preview.data?.pages[0]
  const groups = useMemo(
    () => toFilterGroups(result?.facets ?? [], definitions, draft.attributes),
    [result, definitions, draft.attributes],
  )

  function apply() {
    const problem = validatePriceRange(draft)
    setError(problem)
    if (problem === null) {
      onApply(draft)
    }
  }

  function clear() {
    setError(null)
    setDraft(withoutNarrowingFilters(draft))
  }

  return (
    <SheetLayout
      title="Filter"
      onClose={onClose}
      footer={
        <>
          {countNarrowingFilters(draft) === 0 ? null : (
            <Button
              label="Clear all"
              size={BUTTON_SIZE.lg}
              variant={BUTTON_VARIANT.quiet}
              onPress={clear}
            />
          )}
          <Button
            label={
              result === undefined || !canPreview
                ? SHOW_RESULTS
                : `Show ${describeTotal(result.total)}`
            }
            size={BUTTON_SIZE.lg}
            onPress={apply}
            style={{ flex: 1 }}
          />
        </>
      }
    >
      <DepartmentFacet
        options={departmentOptions(departments, result)}
        onSelect={(verticalId) => onDepartment(verticalId, draft)}
      />
      {usefulGrades(grades, draft.grades).length === 0 ? null : (
        <ChoiceList
          label="Condition"
          mode={CHOICE_MODE.multiple}
          choices={grades.map((grade) => ({
            value: grade.id,
            label: grade.label,
          }))}
          selected={draft.grades}
          onToggle={(value) =>
            setDraft({ ...draft, grades: toggleValue(draft.grades, value) })
          }
        />
      )}
      <PriceFields
        minPrice={draft.minPrice}
        maxPrice={draft.maxPrice}
        error={error}
        onChange={(range) => setDraft({ ...draft, ...range })}
      />
      {groups.map((group) => (
        <ChoiceList
          key={group.key}
          label={group.label}
          mode={CHOICE_MODE.multiple}
          choices={group.options.map((option) => ({
            value: option.value,
            label: formatAttributeValue(group, option.value),
            detail: String(option.count),
          }))}
          selected={draft.attributes[group.key] ?? []}
          onToggle={(value) =>
            setDraft({
              ...draft,
              attributes: {
                ...draft.attributes,
                [group.key]: toggleValue(draft.attributes[group.key] ?? [], value),
              },
            })
          }
        />
      ))}
    </SheetLayout>
  )
}
