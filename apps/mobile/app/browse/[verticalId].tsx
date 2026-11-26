import { readBrowseFilters } from '@auctionhouse/api-client'
import { useLocalSearchParams } from 'expo-router'
import { WithCatalogue } from '@/components/ui/with-catalogue'
import { CategoryScreen } from '@/features/browse/category-screen'

export default function BrowseRoute() {
  const params = useLocalSearchParams<{
    verticalId: string
    category?: string
  }>()
  const { verticalId, category } = params
  return (
    <WithCatalogue>
      {(catalogue) => (
        <CategoryScreen
          key={`${verticalId}:${category ?? ''}`}
          catalogue={catalogue}
          verticalId={verticalId}
          categoryId={category ?? null}
          initialFilters={readBrowseFilters(params)}
        />
      )}
    </WithCatalogue>
  )
}
