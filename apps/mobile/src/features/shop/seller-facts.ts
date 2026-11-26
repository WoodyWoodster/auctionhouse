import { REGION_LABEL, type Shop } from '@auctionhouse/api-client'
import { TraderStatus } from '@auctionhouse/domain'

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

export const FACT_SEPARATOR = ' · '

export function sellerKindLabel(shop: Shop): string {
  return SELLER_KIND_LABEL[shop.traderStatus]
}

export function basedInLabel(shop: Shop): string {
  return `Based in ${REGION_LABEL[shop.region]}`
}

export function joinedMonth(shop: Shop): string {
  return joinedFormatter.format(new Date(shop.createdAt))
}
