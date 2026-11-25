import { useLocalSearchParams } from 'expo-router'
import { WithCatalogue } from '@/components/ui/with-catalogue'
import { ShopScreen } from '@/features/shop/shop-screen'

export default function ShopRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return (
    <WithCatalogue>
      {(catalogue) => <ShopScreen catalogue={catalogue} shopId={id} />}
    </WithCatalogue>
  )
}
