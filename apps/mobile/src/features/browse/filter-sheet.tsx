import {
  type BrowseFilters,
  type ConditionGrade,
  countNarrowingFilters,
  type FilterGroup,
  formatAttributeValue,
  NO_FILTERS,
  SORT_LABEL,
  sortChoices,
  toggleValue,
} from '@auctionhouse/api-client'
import { useState } from 'react'
import { Modal, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button, BUTTON_SIZE, BUTTON_VARIANT } from '@/components/ui/button'
import { CHOICE_MODE, ChoiceList } from '@/components/ui/choice-list'
import { Notice } from '@/components/ui/notice'
import { TextField } from '@/components/ui/text-field'
import { HAIRLINE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { validatePriceRange } from './browse-query'

const DEFAULT_SORT = 'default'
const DEFAULT_SORT_LABEL = 'Default order'

interface FilterSheetProps {
  visible: boolean
  filters: BrowseFilters
  grades: readonly ConditionGrade[]
  filterGroups: readonly FilterGroup[]
  onApply: (filters: BrowseFilters) => void
  onClose: () => void
}

export function FilterSheet(props: FilterSheetProps) {
  return (
    <Modal
      visible={props.visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={props.onClose}
    >
      {props.visible ? <FilterForm {...props} /> : null}
    </Modal>
  )
}

function FilterForm({
  filters,
  grades,
  filterGroups,
  onApply,
  onClose,
}: FilterSheetProps) {
  const theme = useTheme()
  const [draft, setDraft] = useState(filters)
  const [error, setError] = useState<string | null>(null)

  function apply() {
    const problem = validatePriceRange(draft)
    setError(problem)
    if (problem === null) {
      onApply(draft)
    }
  }

  function clear() {
    setError(null)
    setDraft({ ...NO_FILTERS, query: draft.query })
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: SPACE.lg,
          paddingTop: SPACE.lg,
          paddingBottom: SPACE.sm,
          borderBottomWidth: HAIRLINE,
          borderBottomColor: theme.border,
        }}
      >
        <AppText variant="title">Filter and sort</AppText>
        <Button label="Close" variant={BUTTON_VARIANT.plain} onPress={onClose} />
      </View>
      <ScrollView
        contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.xl }}
        keyboardShouldPersistTaps="handled"
      >
        <ChoiceList
          label="Sort by"
          mode={CHOICE_MODE.single}
          choices={[
            { value: DEFAULT_SORT, label: DEFAULT_SORT_LABEL },
            ...sortChoices(draft).map((sort) => ({
              value: sort,
              label: SORT_LABEL[sort],
            })),
          ]}
          selected={[draft.sort ?? DEFAULT_SORT]}
          onToggle={(value) =>
            setDraft({
              ...draft,
              sort: sortChoices(draft).find((sort) => sort === value) ?? null,
            })
          }
        />
        <View style={{ gap: SPACE.md }}>
          <AppText variant="heading">Price</AppText>
          <TextField
            label="Lowest price, in dollars"
            value={draft.minPrice}
            onChangeText={(minPrice) => setDraft({ ...draft, minPrice })}
            keyboardType="decimal-pad"
            placeholder="Any"
          />
          <TextField
            label="Highest price, in dollars"
            value={draft.maxPrice}
            onChangeText={(maxPrice) => setDraft({ ...draft, maxPrice })}
            keyboardType="decimal-pad"
            placeholder="Any"
          />
          <Notice message={error} />
        </View>
        {grades.length === 0 ? null : (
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
        {filterGroups.map((group) => (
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
                  [group.key]: toggleValue(
                    draft.attributes[group.key] ?? [],
                    value,
                  ),
                },
              })
            }
          />
        ))}
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          gap: SPACE.md,
          padding: SPACE.lg,
          paddingBottom: SPACE.xl,
          borderTopWidth: HAIRLINE,
          borderTopColor: theme.border,
          backgroundColor: theme.card,
          boxShadow: theme.shadowRaised,
        }}
      >
        <Button
          label="Clear all"
          size={BUTTON_SIZE.lg}
          variant={BUTTON_VARIANT.outline}
          onPress={clear}
          disabled={countNarrowingFilters(draft) === 0 && draft.sort === null}
          style={{ flex: 1 }}
        />
        <Button
          label="Show results"
          size={BUTTON_SIZE.lg}
          onPress={apply}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  )
}
