import { CalendarIcon, MapPinIcon, UserRoundIcon } from 'lucide-react'
import { InitialAvatar } from '#/components/marketplace/InitialAvatar'
import { RatingSummary } from '#/components/marketplace/RatingSummary'
import { formatDate } from '@auctionhouse/api-client'
import { REGION_LABEL, TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import type { Shop } from '@auctionhouse/api-client'

const FACT_CLASS = 'flex items-center gap-2'
const ICON_CLASS = 'size-4 shrink-0'

export function ShopHeader({ shop }: { shop: Shop }) {
  return (
    <header className="flex items-start gap-4 sm:items-center sm:gap-6">
      <InitialAvatar name={shop.displayName} size="large" />
      <div className="min-w-0">
        <h1 className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
          {shop.displayName}
        </h1>
        <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-muted-foreground">
          <div className={FACT_CLASS}>
            <dt className="sr-only">Reviews</dt>
            <dd className="font-semibold text-foreground">
              <RatingSummary summary={shop.reviews} />
            </dd>
          </div>
          <div className={FACT_CLASS}>
            <UserRoundIcon aria-hidden="true" className={ICON_CLASS} />
            <dt>Selling as</dt>
            <dd className="text-foreground">
              {TRADER_STATUS_LABEL[shop.traderStatus]}
            </dd>
          </div>
          <div className={FACT_CLASS}>
            <MapPinIcon aria-hidden="true" className={ICON_CLASS} />
            <dt>Based in</dt>
            <dd className="text-foreground">{REGION_LABEL[shop.region]}</dd>
          </div>
          <div className={FACT_CLASS}>
            <CalendarIcon aria-hidden="true" className={ICON_CLASS} />
            <dt>Selling since</dt>
            <dd className="text-foreground">{formatDate(shop.createdAt)}</dd>
          </div>
        </dl>
      </div>
    </header>
  )
}
