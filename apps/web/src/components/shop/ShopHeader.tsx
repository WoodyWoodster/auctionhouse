import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { formatDate } from '@auctionhouse/api-client'
import { REGION_LABEL, TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Shop } from '@auctionhouse/api-client'

export function ShopHeader({ shop }: { shop: Shop }) {
  return (
    <header>
      <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance">
        {shop.displayName}
      </h1>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-muted-foreground">
        <div className="flex gap-2">
          <dt>Selling as</dt>
          <dd className="text-foreground">
            {TRADER_STATUS_LABEL[shop.traderStatus]}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt>Based in</dt>
          <dd className="text-foreground">{REGION_LABEL[shop.region]}</dd>
        </div>
        <div className="flex gap-2">
          <dt>Selling since</dt>
          <dd className="text-foreground">{formatDate(shop.createdAt)}</dd>
        </div>
        <div className="flex gap-2">
          <dt>Reviews</dt>
          <dd className="text-foreground">
            <RatingSummary summary={shop.reviews} />
          </dd>
        </div>
      </dl>
    </header>
  )
}
