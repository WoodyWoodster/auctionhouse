import { useLocalSearchParams } from 'expo-router'
import { WithCatalogue } from '@/components/ui/with-catalogue'
import { ListingScreen } from '@/features/listing/listing-screen'

export default function ListingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return (
    <WithCatalogue>
      {(catalogue) => <ListingScreen catalogue={catalogue} listingId={id} />}
    </WithCatalogue>
  )
}
