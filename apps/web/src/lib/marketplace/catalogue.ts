import { attributesForCategory } from '@auctionhouse/domain'
import { CONDITION_LABEL } from './labels'
import type {
  Catalogue,
  CatalogueAttribute,
  Category,
  ConditionGrade,
  GradedListing,
  Listing,
  Vertical,
} from './types'

const PATH_SEPARATOR = ' / '

export interface CategoryChoice {
  id: string
  label: string
}

export interface CategoryChoiceGroup {
  id: string
  label: string
  choices: CategoryChoice[]
}

export interface CategoryChoices {
  ungrouped: CategoryChoice[]
  groups: CategoryChoiceGroup[]
}

export function findVertical(
  catalogue: Catalogue,
  verticalId: string,
): Vertical | null {
  return catalogue.verticals.find((row) => row.id === verticalId) ?? null
}

export function findCategory(
  catalogue: Catalogue,
  categoryId: string,
): Category | null {
  return catalogue.categories.find((row) => row.id === categoryId) ?? null
}

export function childCategories(
  catalogue: Catalogue,
  verticalId: string,
  parentId: string | null,
): Category[] {
  return catalogue.categories.filter(
    (row) => row.verticalId === verticalId && row.parentId === parentId,
  )
}

export function categoryTrail(
  catalogue: Catalogue,
  category: Category,
): Category[] {
  const trail = [category]
  const seen = new Set([category.id])
  let parentId = category.parentId
  while (parentId !== null && !seen.has(parentId)) {
    const parent = findCategory(catalogue, parentId)
    if (parent === null) {
      break
    }
    seen.add(parent.id)
    trail.unshift(parent)
    parentId = parent.parentId
  }
  return trail
}

function leavesUnder(
  catalogue: Catalogue,
  category: Category,
  path: readonly string[],
): CategoryChoice[] {
  const children = childCategories(catalogue, category.verticalId, category.id)
  const here = [...path, category.name]
  return children.length === 0
    ? [{ id: category.id, label: here.join(PATH_SEPARATOR) }]
    : children.flatMap((child) => leavesUnder(catalogue, child, here))
}

export function leafCategoryChoices(
  catalogue: Catalogue,
  verticalId: string,
): CategoryChoices {
  const choices: CategoryChoices = { ungrouped: [], groups: [] }
  for (const top of childCategories(catalogue, verticalId, null)) {
    const children = childCategories(catalogue, verticalId, top.id)
    if (children.length === 0) {
      choices.ungrouped.push({ id: top.id, label: top.name })
    } else {
      choices.groups.push({
        id: top.id,
        label: top.name,
        choices: children.flatMap((child) => leavesUnder(catalogue, child, [])),
      })
    }
  }
  return choices
}

export function gradesFor(
  catalogue: Catalogue,
  verticalId: string,
): ConditionGrade[] {
  return catalogue.conditionGrades.filter((row) => row.verticalId === verticalId)
}

export function findGrade(
  catalogue: Catalogue,
  verticalId: string,
  gradeId: string,
): ConditionGrade | null {
  return (
    catalogue.conditionGrades.find(
      (row) => row.verticalId === verticalId && row.id === gradeId,
    ) ?? null
  )
}

export function attributesForVertical(
  catalogue: Catalogue,
  verticalId: string,
): CatalogueAttribute[] {
  return catalogue.attributes.filter((row) => row.verticalId === verticalId)
}

export function attributesInCategory(
  catalogue: Catalogue,
  category: Category,
): CatalogueAttribute[] {
  return attributesForCategory(
    attributesForVertical(catalogue, category.verticalId),
    category.id,
  )
}

export function gradeListing<Item extends Listing>(
  catalogue: Catalogue,
  listing: Item,
): Item & GradedListing {
  const grade = findGrade(catalogue, listing.verticalId, listing.conditionGrade)
  return {
    ...listing,
    conditionLabel: grade?.label ?? CONDITION_LABEL[listing.condition],
  }
}

export function gradeListings<Item extends Listing>(
  catalogue: Catalogue,
  listings: readonly Item[],
): (Item & GradedListing)[] {
  return listings.map((listing) => gradeListing(catalogue, listing))
}
