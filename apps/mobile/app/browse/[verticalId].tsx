import { useLocalSearchParams } from 'expo-router'
import { WithCatalogue } from '@/components/ui/with-catalogue'
import { CategoryScreen } from '@/features/browse/category-screen'

export default function BrowseRoute() {
  const { verticalId, category } = useLocalSearchParams<{
    verticalId: string
    category?: string
  }>()
  return (
    <WithCatalogue>
      {(catalogue) => (
        <CategoryScreen
          key={`${verticalId}:${category ?? ''}`}
          catalogue={catalogue}
          verticalId={verticalId}
          categoryId={category ?? null}
        />
      )}
    </WithCatalogue>
  )
}
