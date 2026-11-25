import { AmountList } from '#/components/marketplace/AmountList'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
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
      className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-card sm:p-6"
    >
      <PriceTag
        minorUnits={listing.priceMinorUnits}
        currency={listing.currency}
        size="large"
      />
      <AmountList
        currency={listing.currency}
        className="max-w-none"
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
      <div className="flex flex-col gap-3">
        <AddToCartButton
          listingId={listing.id}
          isSignedIn={isSignedIn}
          isInCart={isInCart}
        />
        <BuyNowButton listingId={listing.id} isSignedIn={isSignedIn} />
      </div>
      <BuyerReassurance className="border-t pt-5" />
    </aside>
  )
}
