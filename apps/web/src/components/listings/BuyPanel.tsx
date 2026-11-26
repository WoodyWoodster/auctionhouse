import { Link } from '@tanstack/react-router'
import { LockIcon } from 'lucide-react'
import type { ReactNode, Ref } from 'react'
import { Callout } from '#/components/common/Callout'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
import { PriceTag } from '#/components/marketplace/PriceTag'
import { ShippingCost } from '#/components/marketplace/ShippingCost'
import { type GradedListing, formatMoney } from '@auctionhouse/api-client'
import { PAGE_TITLE_CLASS, TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { AddToCartButton } from './AddToCartButton'
import { BuyNowButton } from './BuyNowButton'

const TITLE_ID = 'listing-title'

interface BuyPanelProps {
  listing: GradedListing
  conditionDescription: string | null
  isSignedIn: boolean
  isInCart: boolean
  isOwnListing: boolean
  actionsRef: Ref<HTMLDivElement>
  children?: ReactNode
}

export function BuyPanel({
  listing,
  conditionDescription,
  isSignedIn,
  isInCart,
  isOwnListing,
  actionsRef,
  children,
}: BuyPanelProps) {
  const hasShippingCost = listing.shippingMinorUnits > 0

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col gap-5 md:rounded-lg md:border md:bg-card md:p-6"
    >
      <header className="flex flex-col gap-2">
        <h1 id={TITLE_ID} className={PAGE_TITLE_CLASS}>
          {listing.title}
        </h1>
        <p className="type-ui text-muted-foreground">
          <span className="sr-only">Condition: </span>
          <span className="font-medium text-foreground">
            {listing.conditionLabel}
          </span>
          {conditionDescription === null ? null : (
            <>
              <span aria-hidden="true"> · </span>
              {conditionDescription}
            </>
          )}
        </p>
      </header>
      <div className="flex flex-col gap-1">
        <p>
          <span className="sr-only">Price: </span>
          <PriceTag
            minorUnits={listing.priceMinorUnits}
            currency={listing.currency}
            size="large"
          />
        </p>
        <p className="type-ui text-muted-foreground tabular-nums">
          <ShippingCost
            minorUnits={listing.shippingMinorUnits}
            currency={listing.currency}
            prefixed
          />
          {hasShippingCost ? (
            <>
              <span aria-hidden="true"> · </span>
              <span className="font-medium text-foreground">
                {formatMoney(
                  listing.priceMinorUnits + listing.shippingMinorUnits,
                  listing.currency,
                )}{' '}
                total
              </span>
            </>
          ) : null}
        </p>
      </div>
      {isOwnListing ? (
        <Callout title="This is your listing">
          You cannot buy your own item. Edit it or take it off sale in{' '}
          <Link to={ROUTES.sell} className={TEXT_LINK_CLASS}>
            Selling
          </Link>
          .
        </Callout>
      ) : (
        <div ref={actionsRef} className="flex flex-col gap-3">
          <AddToCartButton listingId={listing.id} isInCart={isInCart} />
          <BuyNowButton listingId={listing.id} isSignedIn={isSignedIn} />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <BuyerReassurance />
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <LockIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          Safe, encrypted checkout
        </p>
      </div>
      {children}
    </section>
  )
}
