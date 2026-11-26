import { AttributeType } from '@auctionhouse/domain'
import { usesRadios } from '@auctionhouse/api-client'
import type { CatalogueAttribute } from '@auctionhouse/api-client'
import { FieldLegend, FieldSet } from '#/components/ui/field'
import {
  attributeFieldName,
  type ListingClassification,
} from '#/lib/marketplace/use-listing-classification'
import { cn } from '#/lib/utils'
import { AttributeField } from './AttributeField'
import { FORM_COLUMNS_CLASS } from './listing-form-layout'

function spansRow(definition: CatalogueAttribute): boolean {
  return definition.type === AttributeType.Choice && usesRadios(definition)
}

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
    <FieldSet>
      <FieldLegend variant="label" className="mb-3">
        Item details
        <span className="ml-2 font-normal text-muted-foreground">
          Buyers filter by these
        </span>
      </FieldLegend>
      <div className={FORM_COLUMNS_CLASS}>
        {definitions.map((definition) => (
          <div
            key={definition.key}
            className={cn(spansRow(definition) && 'col-span-full')}
          >
            <AttributeField
              definition={definition}
              value={selection.attributes[definition.key] ?? ''}
              onChange={(value) =>
                classification.setAttribute(definition.key, value)
              }
              disabled={disabled}
              error={errors[attributeFieldName(definition.key)]}
            />
          </div>
        ))}
      </div>
    </FieldSet>
  )
}
