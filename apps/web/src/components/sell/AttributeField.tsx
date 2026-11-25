import { AttributeType, MAX_ATTRIBUTE_TEXT_LENGTH } from '@auctionhouse/domain'
import { ChoiceField } from '#/components/forms/ChoiceField'
import { SelectField } from '#/components/forms/SelectField'
import { TextField } from '#/components/forms/TextField'
import { NativeSelectOption } from '#/components/ui/native-select'
import {
  attributeHint,
  attributeLabel,
  currentYear,
  usesRadios,
} from '#/lib/marketplace/attributes'
import type { CatalogueAttribute } from '#/lib/marketplace/types'
import { attributeFieldName } from '#/lib/marketplace/use-listing-classification'

const NO_AUTOCOMPLETE = 'off'

interface AttributeFieldProps {
  definition: CatalogueAttribute
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error: string | undefined
}

export function AttributeField({
  definition,
  value,
  onChange,
  disabled,
  error,
}: AttributeFieldProps) {
  const name = attributeFieldName(definition.key)
  const label = attributeLabel(definition)

  if (definition.type === AttributeType.Choice) {
    const options = definition.options ?? []
    return usesRadios(definition) ? (
      <ChoiceField
        legend={label}
        name={name}
        choices={options.map((option) => ({ value: option, label: option }))}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error}
      />
    ) : (
      <SelectField
        label={label}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        error={error}
        required={definition.required}
      >
        <NativeSelectOption value="">
          {definition.required ? 'Choose an option' : 'Not specified'}
        </NativeSelectOption>
        {options.map((option) => (
          <NativeSelectOption key={option} value={option}>
            {option}
          </NativeSelectOption>
        ))}
      </SelectField>
    )
  }

  const isText = definition.type === AttributeType.Text
  return (
    <TextField
      label={label}
      name={name}
      type="text"
      autoComplete={NO_AUTOCOMPLETE}
      inputMode={
        isText
          ? undefined
          : definition.type === AttributeType.Year
            ? 'numeric'
            : 'decimal'
      }
      value={value}
      onChange={onChange}
      disabled={disabled}
      error={error}
      hint={attributeHint(definition, currentYear())}
      required={definition.required}
      maxLength={isText ? MAX_ATTRIBUTE_TEXT_LENGTH : undefined}
    />
  )
}
