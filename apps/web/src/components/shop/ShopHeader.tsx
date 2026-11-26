import { TraderStatus } from '@auctionhouse/domain'
import { BuyerReassurance } from '#/components/marketplace/BuyerReassurance'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { REGION_LABEL, type Shop } from '@auctionhouse/api-client'
import { PAGE_TITLE_CLASS } from '#/lib/layout'
import { showsRating } from '#/lib/marketplace/ratings'
import { cn } from '#/lib/utils'
import { SHOP_REVIEWS_ID } from './shop-facts'

const SELLER_KIND_LABEL: Record<TraderStatus, string> = {
  [TraderStatus.Private]: 'Private seller',
  [TraderStatus.Trader]: 'Business seller',
}

const MEMBER_SINCE_LOCALE = 'en-US'
const MEMBER_SINCE_TIME_ZONE = 'UTC'
const memberSinceFormatter = new Intl.DateTimeFormat(MEMBER_SINCE_LOCALE, {
  month: 'short',
  year: 'numeric',
  timeZone: MEMBER_SINCE_TIME_ZONE,
})

export function ShopHeader({ shop }: { shop: Shop }) {
  return (
    <header className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <InitialAvatar name={shop.displayName} size="large" />
        <div className="min-w-0">
          <h1 className={cn(PAGE_TITLE_CLASS, 'break-words')}>
            {shop.displayName}
          </h1>
          <p className="mt-1 type-ui text-muted-foreground">
            {SELLER_KIND_LABEL[shop.traderStatus]}
            <span aria-hidden="true"> · </span>
            Based in {REGION_LABEL[shop.region]}
            <span aria-hidden="true"> · </span>
            <span className="whitespace-nowrap">
              Member since{' '}
              <time dateTime={shop.createdAt}>
                {memberSinceFormatter.format(new Date(shop.createdAt))}
              </time>
            </span>
          </p>
          {showsRating(shop.reviews) ? (
            <a
              href={`#${SHOP_REVIEWS_ID}`}
              className="mt-1 inline-flex rounded-sm type-ui underline-offset-4 hover:underline"
            >
              <RatingSummary summary={shop.reviews} />
            </a>
          ) : null}
        </div>
      </div>
      <BuyerReassurance className="lg:max-w-md" />
    </header>
  )
}
