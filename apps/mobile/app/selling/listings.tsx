import { WithCatalogue } from '@/components/ui/with-catalogue'
import { SellerListingsScreen } from '@/features/selling/seller-listings-screen'

export default function SellerListingsRoute() {
  return (
    <WithCatalogue>
      {(catalogue) => <SellerListingsScreen catalogue={catalogue} />}
    </WithCatalogue>
  )
}
