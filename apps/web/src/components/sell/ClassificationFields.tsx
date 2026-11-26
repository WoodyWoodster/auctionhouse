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
import { FORM_COLUMNS_CLASS } from './listing-form-layout'

const DEPARTMENT_HINT =
  'Decides where buyers find it and which details they can filter by.'
const CATEGORY_HINT = 'Pick the closest match.'
const CONDITION_HINT = 'Buyers see this grade on the listing.'
const NEEDS_DEPARTMENT = 'Choose a department first'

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
  const { selection, errors, categoryChoices, grades, vertical } =
    classification
  const hasDepartment = categoryChoices !== null
  const grade = grades.find((row) => row.id === selection.conditionGrade)

  return (
    <>
      <div className={FORM_COLUMNS_CLASS}>
        <SelectField
          label="Department"
          name={CLASSIFICATION_FIELD.vertical}
          value={selection.verticalId}
          onChange={classification.setVertical}
          disabled={disabled}
          error={errors[CLASSIFICATION_FIELD.vertical]}
          hint={vertical?.description ?? DEPARTMENT_HINT}
        >
          <NativeSelectOption value="">Choose a department</NativeSelectOption>
          {verticals.map((row) => (
            <NativeSelectOption key={row.id} value={row.id}>
              {row.name}
            </NativeSelectOption>
          ))}
        </SelectField>
        <SelectField
          label="Category"
          name={CLASSIFICATION_FIELD.category}
          value={selection.categoryId}
          onChange={classification.setCategory}
          disabled={disabled || !hasDepartment}
          error={hasDepartment ? errors[CLASSIFICATION_FIELD.category] : undefined}
          hint={hasDepartment ? CATEGORY_HINT : undefined}
        >
          <NativeSelectOption value="">
            {hasDepartment ? 'Choose a category' : NEEDS_DEPARTMENT}
          </NativeSelectOption>
          {categoryChoices?.ungrouped.map((choice) => (
            <NativeSelectOption key={choice.id} value={choice.id}>
              {choice.label}
            </NativeSelectOption>
          ))}
          {categoryChoices?.groups.map((group) => (
            <NativeSelectOptGroup key={group.id} label={group.label}>
              {group.choices.map((choice) => (
                <NativeSelectOption key={choice.id} value={choice.id}>
                  {choice.label}
                </NativeSelectOption>
              ))}
            </NativeSelectOptGroup>
          ))}
        </SelectField>
      </div>
      <SelectField
        label="Condition"
        name={CLASSIFICATION_FIELD.conditionGrade}
        value={selection.conditionGrade}
        onChange={classification.setConditionGrade}
        disabled={disabled || !hasDepartment}
        error={
          hasDepartment ? errors[CLASSIFICATION_FIELD.conditionGrade] : undefined
        }
        hint={hasDepartment ? (grade?.description ?? CONDITION_HINT) : undefined}
      >
        <NativeSelectOption value="">
          {hasDepartment ? 'Choose a condition' : NEEDS_DEPARTMENT}
        </NativeSelectOption>
        {grades.map((row) => (
          <NativeSelectOption key={row.id} value={row.id}>
            {row.label}
          </NativeSelectOption>
        ))}
      </SelectField>
    </>
  )
}
