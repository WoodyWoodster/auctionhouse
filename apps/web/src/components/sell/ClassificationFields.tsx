import { CHOICE_LAYOUT, ChoiceField } from '#/components/forms/ChoiceField'
import { SelectField } from '#/components/forms/SelectField'
import {
  NativeSelectOptGroup,
  NativeSelectOption,
} from '#/components/ui/native-select'
import {
  CLASSIFICATION_FIELD,
  type ListingClassification,
} from '#/lib/marketplace/use-listing-classification'
import type { Vertical } from '@auctionhouse/api-client'

interface ClassificationFieldsProps {
  verticals: readonly Vertical[]
  classification: ListingClassification
  disabled: boolean
}

export function ClassificationFields({
  verticals,
  classification,
  disabled,
}: ClassificationFieldsProps) {
  const { selection, errors, categoryChoices, grades } = classification

  return (
    <>
      <ChoiceField
        legend="Part of the marketplace"
        name={CLASSIFICATION_FIELD.vertical}
        layout={CHOICE_LAYOUT.cards}
        choices={verticals.map((vertical) => ({
          value: vertical.id,
          label: vertical.name,
          description: vertical.description,
        }))}
        value={selection.verticalId}
        onChange={classification.setVertical}
        disabled={disabled}
        error={errors[CLASSIFICATION_FIELD.vertical]}
      />
      {categoryChoices === null ? null : (
        <SelectField
          label="Category"
          name={CLASSIFICATION_FIELD.category}
          value={selection.categoryId}
          onChange={classification.setCategory}
          disabled={disabled}
          error={errors[CLASSIFICATION_FIELD.category]}
          hint="Pick the closest match. Buyers browse and filter by category."
        >
          <NativeSelectOption value="">Choose a category</NativeSelectOption>
          {categoryChoices.ungrouped.map((choice) => (
            <NativeSelectOption key={choice.id} value={choice.id}>
              {choice.label}
            </NativeSelectOption>
          ))}
          {categoryChoices.groups.map((group) => (
            <NativeSelectOptGroup key={group.id} label={group.label}>
              {group.choices.map((choice) => (
                <NativeSelectOption key={choice.id} value={choice.id}>
                  {choice.label}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </SelectField>
      )}
      {grades.length === 0 ? null : (
        <ChoiceField
          legend="Condition"
          name={CLASSIFICATION_FIELD.conditionGrade}
          choices={grades.map((grade) => ({
            value: grade.id,
            label: grade.label,
            description: grade.description,
          }))}
          value={selection.conditionGrade}
          onChange={classification.setConditionGrade}
          disabled={disabled}
          error={errors[CLASSIFICATION_FIELD.conditionGrade]}
        />
      )}
    </>
  )
}
