import { type AttributeValues, validateAttributes } from '@auctionhouse/domain'
import { useState } from 'react'
import { currentYear, describeAttributeIssue } from '@auctionhouse/api-client'
import {
  attributesInCategory,
  findCategory,
  findVertical,
  gradesFor,
  leafCategoryChoices,
} from '@auctionhouse/api-client'
import type { AttributeProblem, Catalogue, CatalogueAttribute } from '@auctionhouse/api-client'

export const CLASSIFICATION_FIELD = {
  vertical: 'vertical',
  category: 'category',
  conditionGrade: 'conditionGrade',
  declaration: 'declaration',
} as const

const ATTRIBUTE_FIELD_PREFIX = 'attribute.'

const MESSAGE = {
  vertical: 'Choose what you are selling.',
  category: 'Choose a category.',
  conditionGrade: 'Choose a condition.',
  declaration: 'Confirm this to list the item here.',
} as const

interface Selection {
  verticalId: string
  categoryId: string
  conditionGrade: string
  attributes: Record<string, string>
  declarationAccepted: boolean
}

export interface Classification {
  categoryId: string
  conditionGrade: string
  attributes: AttributeValues
  declarationAccepted: boolean
}

type Errors = Record<string, string>

const EMPTY_SELECTION: Selection = {
  verticalId: '',
  categoryId: '',
  conditionGrade: '',
  attributes: {},
  declarationAccepted: false,
}

export function attributeFieldName(key: string): string {
  return `${ATTRIBUTE_FIELD_PREFIX}${key}`
}

function attributeErrors(
  definitions: readonly CatalogueAttribute[],
  problems: readonly AttributeProblem[],
): Errors {
  const year = currentYear()
  const errors: Errors = {}
  for (const problem of problems) {
    const definition = definitions.find((row) => row.key === problem.key)
    if (definition !== undefined) {
      errors[attributeFieldName(problem.key)] = describeAttributeIssue(
        definition,
        problem.issue,
        year,
      )
    }
  }
  return errors
}

function withoutBlanks(values: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(values).filter(([, value]) => value.trim() !== ''),
  )
}

export function useListingClassification(catalogue: Catalogue) {
  const [selection, setSelection] = useState(EMPTY_SELECTION)
  const [errors, setErrors] = useState<Errors>({})

  const vertical = findVertical(catalogue, selection.verticalId)
  const category = findCategory(catalogue, selection.categoryId)
  const definitions =
    category === null ? [] : attributesInCategory(catalogue, category)
  const declaration = vertical?.declaration ?? null

  function clearError(field: string) {
    setErrors(({ [field]: _cleared, ...rest }) => rest)
  }

  function setVertical(verticalId: string) {
    setSelection({ ...EMPTY_SELECTION, verticalId })
    setErrors({})
  }

  function setCategory(categoryId: string) {
    const next = findCategory(catalogue, categoryId)
    const keys =
      next === null
        ? []
        : attributesInCategory(catalogue, next).map((row) => row.key)
    setSelection((current) => ({
      ...current,
      categoryId,
      attributes: Object.fromEntries(
        Object.entries(current.attributes).filter(([key]) => keys.includes(key)),
      ),
    }))
    clearError(CLASSIFICATION_FIELD.category)
  }

  function setConditionGrade(conditionGrade: string) {
    setSelection((current) => ({ ...current, conditionGrade }))
    clearError(CLASSIFICATION_FIELD.conditionGrade)
  }

  function setAttribute(key: string, value: string) {
    setSelection((current) => ({
      ...current,
      attributes: { ...current.attributes, [key]: value },
    }))
    clearError(attributeFieldName(key))
  }

  function setDeclarationAccepted(declarationAccepted: boolean) {
    setSelection((current) => ({ ...current, declarationAccepted }))
    clearError(CLASSIFICATION_FIELD.declaration)
  }

  function check(): { errors: Errors; attributes: AttributeValues } {
    const found: Errors = {}
    if (vertical === null) {
      found[CLASSIFICATION_FIELD.vertical] = MESSAGE.vertical
    }
    if (category === null) {
      found[CLASSIFICATION_FIELD.category] = MESSAGE.category
    }
    if (selection.conditionGrade === '') {
      found[CLASSIFICATION_FIELD.conditionGrade] = MESSAGE.conditionGrade
    }
    const validation = validateAttributes(
      definitions,
      withoutBlanks(selection.attributes),
      currentYear(),
    )
    if (!validation.ok) {
      Object.assign(found, attributeErrors(definitions, validation.problems))
    }
    if (declaration !== null && !selection.declarationAccepted) {
      found[CLASSIFICATION_FIELD.declaration] = MESSAGE.declaration
    }
    return { errors: found, attributes: validation.ok ? validation.values : {} }
  }

  function fieldOrder(): string[] {
    return [
      CLASSIFICATION_FIELD.vertical,
      CLASSIFICATION_FIELD.category,
      CLASSIFICATION_FIELD.conditionGrade,
      ...definitions.map((row) => attributeFieldName(row.key)),
      CLASSIFICATION_FIELD.declaration,
    ]
  }

  function validate(): string | null {
    const found = check().errors
    setErrors(found)
    return fieldOrder().find((field) => found[field] !== undefined) ?? null
  }

  function toClassification(): Classification | null {
    const checked = check()
    if (Object.keys(checked.errors).length > 0) {
      return null
    }
    return {
      categoryId: selection.categoryId,
      conditionGrade: selection.conditionGrade,
      attributes: checked.attributes,
      declarationAccepted: selection.declarationAccepted,
    }
  }

  function applyProblems(problems: readonly AttributeProblem[]) {
    setErrors((current) => ({
      ...current,
      ...attributeErrors(definitions, problems),
    }))
  }

  function reset() {
    setSelection(EMPTY_SELECTION)
    setErrors({})
  }

  return {
    selection,
    errors,
    vertical,
    declaration,
    definitions,
    categoryChoices:
      vertical === null ? null : leafCategoryChoices(catalogue, vertical.id),
    grades: vertical === null ? [] : gradesFor(catalogue, vertical.id),
    setVertical,
    setCategory,
    setConditionGrade,
    setAttribute,
    setDeclarationAccepted,
    validate,
    toClassification,
    applyProblems,
    reset,
  }
}

export type ListingClassification = ReturnType<typeof useListingClassification>
