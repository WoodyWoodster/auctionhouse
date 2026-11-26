import {
  attributesForVertical,
  attributesInCategory,
  type Catalogue,
  categoryTrail,
  childCategories,
  findCategory,
  findVertical,
  gradesFor,
  NO_FILTERS,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Stack } from 'expo-router/stack'
import { useMemo, useState } from 'react'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { EmptyState } from '@/components/ui/screen-state'
import { HAIRLINE, MIN_TOUCH_TARGET, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { BrowseView } from './browse-view'

interface CategoryScreenProps {
  catalogue: Catalogue
  verticalId: string
  categoryId: string | null
}

export function CategoryScreen({
  catalogue,
  verticalId,
  categoryId,
}: CategoryScreenProps) {
  const theme = useTheme()
  const [filters, setFilters] = useState(NO_FILTERS)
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
        title="This part of the marketplace could not be found."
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
            <AppText variant={category === null ? 'body' : 'small'} tone="muted">
              {category === null
                ? vertical.description
                : [vertical.name, ...trail.map((item) => item.name)].join(' / ')}
            </AppText>
            {subcategories.length === 0 ? null : (
              <View
                accessibilityLabel="Narrow by category"
                style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm }}
              >
                {subcategories.map((child) => (
                  <Link
                    key={child.id}
                    href={{
                      pathname: '/browse/[verticalId]',
                      params: { verticalId, category: child.id },
                    }}
                    push
                    asChild
                  >
                    <Pressable
                      accessibilityRole="link"
                      style={{
                        minHeight: MIN_TOUCH_TARGET,
                        justifyContent: 'center',
                        paddingHorizontal: SPACE.lg,
                        borderRadius: RADIUS.pill,
                        borderWidth: HAIRLINE,
                        borderColor: theme.borderStrong,
                        backgroundColor: theme.card,
                        boxShadow: theme.shadowControl,
                      }}
                    >
                      <AppText variant="detail" weight="semibold">
                        {child.name}
                      </AppText>
                    </Pressable>
                  </Link>
                ))}
              </View>
            )}
          </View>
        }
      />
    </>
  )
}
