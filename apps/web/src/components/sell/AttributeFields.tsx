import { FieldLegend, FieldSet } from '#/components/ui/field'
import {
  attributeFieldName,
  type ListingClassification,
} from '#/lib/marketplace/use-listing-classification'
import { AttributeField } from './AttributeField'

interface AttributeFieldsProps {
  classification: ListingClassification
  disabled: boolean
}

export function AttributeFields({
  classification,
  disabled,
}: AttributeFieldsProps) {
  const { definitions, selection, errors } = classification
  if (definitions.length === 0) {
    return null
  }

  return (
    <FieldSet className="gap-5 rounded-xl bg-muted/60 p-4">
      <FieldLegend className="float-left mb-0 w-full font-semibold">
        Item details
      </FieldLegend>
      {definitions.map((definition) => (
        <AttributeField
          key={definition.key}
          definition={definition}
          value={selection.attributes[definition.key] ?? ''}
          onChange={(value) =>
            classification.setAttribute(definition.key, value)
          }
          disabled={disabled}
          error={errors[attributeFieldName(definition.key)]}
        />
      ))}
    </FieldSet>
  )
}
