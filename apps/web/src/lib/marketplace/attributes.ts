import {
  type AttributeDefinition,
  AttributeIssue,
  AttributeType,
  type AttributeValue,
  type AttributeValues,
  EARLIEST_YEAR,
  MAX_ATTRIBUTE_TEXT_LENGTH,
} from '@auctionhouse/domain'
import type { ListingDetail } from './types'

export const MAX_RADIO_CHOICES = 4
export const BRAND_ATTRIBUTE_KEY = 'brand'

interface Range {
  min: number | null
  max: number | null
}

export function currentYear(): number {
  return new Date().getFullYear()
}

function rangeOf(definition: AttributeDefinition, year: number): Range {
  const isYear = definition.type === AttributeType.Year
  return {
    min: definition.min ?? (isYear ? EARLIEST_YEAR : null),
    max: definition.max ?? (isYear ? year + 1 : null),
  }
}

function describeRange({ min, max }: Range): string | null {
  if (min !== null && max !== null) {
    return `between ${min} and ${max}`
  }
  if (min !== null) {
    return `of ${min} or more`
  }
  return max === null ? null : `of ${max} or less`
}

export function attributeLabel(definition: AttributeDefinition): string {
  const unit = definition.unit === null ? '' : `, in ${definition.unit}`
  const requirement = definition.required ? 'required' : 'optional'
  return `${definition.label}${unit} (${requirement})`
}

export function attributeHint(
  definition: AttributeDefinition,
  year: number,
): string | undefined {
  const range = describeRange(rangeOf(definition, year))
  switch (definition.type) {
    case AttributeType.Year:
      return range === null ? 'A four-digit year.' : `A year ${range}.`
    case AttributeType.Number:
      return range === null ? undefined : `A number ${range}.`
    case AttributeType.Text:
    case AttributeType.Choice:
      return undefined
  }
}

export function describeAttributeIssue(
  definition: AttributeDefinition,
  issue: AttributeIssue,
  year: number,
): string {
  switch (issue) {
    case AttributeIssue.Required:
      return definition.type === AttributeType.Choice
        ? `Choose an option for ${definition.label.toLowerCase()}.`
        : `Enter ${definition.label.toLowerCase()}.`
    case AttributeIssue.InvalidChoice:
      return 'Choose one of the listed options.'
    case AttributeIssue.InvalidNumber:
      return definition.type === AttributeType.Year
        ? 'Enter a whole year, like 1981.'
        : 'Enter a number, using digits only.'
    case AttributeIssue.InvalidText:
      return `Use ${MAX_ATTRIBUTE_TEXT_LENGTH} characters or fewer.`
    case AttributeIssue.OutOfRange: {
      const range = describeRange(rangeOf(definition, year))
      return range === null ? 'Enter a different value.' : `Enter a value ${range}.`
    }
    case AttributeIssue.Unknown:
      return 'This detail does not apply to the chosen category. Remove it.'
  }
}

export function formatAttributeValue(
  definition: Pick<AttributeDefinition, 'unit'>,
  value: AttributeValue,
): string {
  return definition.unit === null ? String(value) : `${value} ${definition.unit}`
}

export function listingDetails(
  definitions: readonly AttributeDefinition[],
  values: AttributeValues,
): ListingDetail[] {
  return definitions.flatMap((definition) => {
    const value = values[definition.key]
    return value === undefined
      ? []
      : [
          {
            key: definition.key,
            label: definition.label,
            value: formatAttributeValue(definition, value),
          },
        ]
  })
}

export function usesRadios(definition: AttributeDefinition): boolean {
  return (
    definition.required &&
    definition.options !== null &&
    definition.options.length <= MAX_RADIO_CHOICES
  )
}
