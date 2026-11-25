import { AmountList } from '#/components/marketplace/AmountList'
import { PriceTag } from '#/components/marketplace/PriceTag'
import type { Listing } from '@auctionhouse/api-client'
import { AddToCartButton } from './AddToCartButton'
import { BuyNowButton } from './BuyNowButton'

interface BuyPanelProps {
  listing: Listing
  isSignedIn: boolean
  isInCart: boolean
}

export function BuyPanel({ listing, isSignedIn, isInCart }: BuyPanelProps) {
  return (
    <aside
      aria-label="Price and purchase"
      className="flex flex-col gap-5 rounded-lg border bg-card p-5"
    >
      <PriceTag
        minorUnits={listing.priceMinorUnits}
        currency={listing.currency}
        size="large"
      />
      <AmountList
        currency={listing.currency}
        rows={[
          { label: 'Item', minorUnits: listing.priceMinorUnits },
          { label: 'Shipping', minorUnits: listing.shippingMinorUnits },
          {
            label: 'Total',
            minorUnits: listing.priceMinorUnits + listing.shippingMinorUnits,
            isTotal: true,
          },
        ]}
      />
      <BuyNowButton listingId={listing.id} isSignedIn={isSignedIn} />
      <AddToCartButton
        listingId={listing.id}
        isSignedIn={isSignedIn}
        isInCart={isInCart}
      />
    </aside>
  )
}
