import {
  attributesForVertical,
  attributesInCategory,
  type BrowseFilters,
  type Catalogue,
  categoryTrail,
  childCategories,
  findCategory,
  findVertical,
  gradesFor,
} from '@auctionhouse/api-client'
import { Stack } from 'expo-router/stack'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { EmptyState } from '@/components/ui/screen-state'
import { SPACE } from '@/theme/tokens'
import { carriedSearch } from './browse-facets'
import { BrowseView } from './browse-view'
import { LinkChip } from './link-chip'
import { ResultsHeading } from './results-heading'
import { ScrollRow } from './scroll-row'

const TRAIL_SEPARATOR = ' / '

interface CategoryScreenProps {
  catalogue: Catalogue
  verticalId: string
  categoryId: string | null
  initialFilters: BrowseFilters
}

export function CategoryScreen({
  catalogue,
  verticalId,
  categoryId,
  initialFilters,
}: CategoryScreenProps) {
  const [filters, setFilters] = useState(initialFilters)
  const vertical = findVertical(catalogue, verticalId)
  const found = categoryId === null ? null : findCategory(catalogue, categoryId)
  const category = found?.verticalId === verticalId ? found : null
  const scope = useMemo(
    () => (category === null ? { verticalId } : { verticalId, categoryId: category.id }),
    [verticalId, category],
  )
  const definitions = useMemo(
    () =>
      category === null
        ? attributesForVertical(catalogue, verticalId).filter(
            (definition) => definition.categoryId === null,
          )
        : attributesInCategory(catalogue, category),
    [catalogue, verticalId, category],
  )
  const grades = useMemo(
    () => gradesFor(catalogue, verticalId),
    [catalogue, verticalId],
  )

  if (vertical === null || (categoryId !== null && category === null)) {
    return (
      <EmptyState
        title="This department could not be found"
        message="It may have been renamed or removed."
      />
    )
  }

  const subcategories = childCategories(catalogue, verticalId, category?.id ?? null)
  const trail = category === null ? [] : categoryTrail(catalogue, category)

  return (
    <>
      <Stack.Screen options={{ title: category?.name ?? vertical.name }} />
      <BrowseView
        catalogue={catalogue}
        scope={scope}
        filters={filters}
        onFiltersChange={setFilters}
        grades={grades}
        definitions={definitions}
        header={
          <View style={{ gap: SPACE.md }}>
            <ResultsHeading query={filters.query} />
            <AppText variant="ui" tone="muted">
              {category === null
                ? vertical.description
                : [vertical.name, ...trail.map((item) => item.name)].join(
                    TRAIL_SEPARATOR,
                  )}
            </AppText>
            {subcategories.length === 0 ? null : (
              <ScrollRow accessibilityLabel="Narrow by category">
                {subcategories.map((child) => (
                  <LinkChip
                    key={child.id}
                    label={child.name}
                    href={{
                      pathname: '/browse/[verticalId]',
                      params: {
                        verticalId,
                        category: child.id,
                        ...carriedSearch(filters),
                      },
                    }}
                    push
                  />
                ))}
              </ScrollRow>
            )}
          </View>
        }
      />
    </>
  )
}
