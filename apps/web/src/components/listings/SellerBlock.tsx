import { TraderStatus } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { REGION_LABEL, type Shop } from '@auctionhouse/api-client'
import { showsRating } from '#/lib/marketplace/ratings'
import { ROUTES } from '#/lib/site'
import { QUIET_ACTION_CLASS } from './quiet-action'

const HEADING_ID = 'seller-heading'
const HEADING = { known: 'Sold by', unknown: 'Seller' } as const

const SELLER_KIND_LABEL: Record<TraderStatus, string> = {
  [TraderStatus.Private]: 'Private seller',
  [TraderStatus.Trader]: 'Business seller',
}

const JOINED_LOCALE = 'en-US'
const JOINED_TIME_ZONE = 'UTC'
const joinedFormatter = new Intl.DateTimeFormat(JOINED_LOCALE, {
  month: 'short',
  year: 'numeric',
  timeZone: JOINED_TIME_ZONE,
})

function SellerIdentity({ shop }: { shop: Shop }) {
  return (
    <>
      <div className="flex items-start gap-3">
        <InitialAvatar name={shop.displayName} />
        <div className="flex min-w-0 flex-col">
          <Link
            to={ROUTES.shop}
            params={{ id: shop.id }}
            className="self-start rounded-sm type-title-sm break-words underline-offset-4 hover:underline pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5"
          >
            {shop.displayName}
          </Link>
          <p className="type-small text-muted-foreground">
            {SELLER_KIND_LABEL[shop.traderStatus]}
            <span aria-hidden="true"> · </span>
            Based in {REGION_LABEL[shop.region]}
          </p>
          <p className="type-small text-muted-foreground">
            Joined {joinedFormatter.format(new Date(shop.createdAt))}
          </p>
        </div>
      </div>
      {showsRating(shop.reviews) ? (
        <p className="type-small">
          <RatingSummary summary={shop.reviews} />
        </p>
      ) : null}
    </>
  )
}

interface SellerBlockProps {
  shop: Shop | null
  children?: ReactNode
}

export function SellerBlock({ shop, children }: SellerBlockProps) {
  return (
    <section
      aria-labelledby={HEADING_ID}
      className="flex flex-col gap-3 border-t pt-5"
    >
      <h2 id={HEADING_ID} className="type-caption text-muted-foreground">
        {shop === null ? HEADING.unknown : HEADING.known}
      </h2>
      {shop === null ? null : <SellerIdentity shop={shop} />}
      <div className="flex flex-wrap items-center gap-x-6">
        {children}
        {shop === null ? null : (
          <Link
            to={ROUTES.shop}
            params={{ id: shop.id }}
            className={QUIET_ACTION_CLASS}
          >
            Visit shop
          </Link>
        )}
      </div>
    </section>
  )
}
