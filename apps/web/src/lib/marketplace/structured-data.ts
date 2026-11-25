import { ListingCondition, ListingStatus } from '@auctionhouse/domain'
import { toDecimalAmount } from '@auctionhouse/api-client'
import type { GradedListing, ProductStructuredData } from '@auctionhouse/api-client'

const SCHEMA_CONTEXT = 'https://schema.org'

const SCHEMA_TYPE = {
  product: 'Product',
  offer: 'Offer',
  brand: 'Brand',
  seller: 'Organization',
} as const

const AVAILABILITY = {
  inStock: `${SCHEMA_CONTEXT}/InStock`,
  madeToOrder: `${SCHEMA_CONTEXT}/MadeToOrder`,
  outOfStock: `${SCHEMA_CONTEXT}/OutOfStock`,
} as const

const ITEM_CONDITION: Record<ListingCondition, string> = {
  [ListingCondition.New]: `${SCHEMA_CONTEXT}/NewCondition`,
  [ListingCondition.MadeToOrder]: `${SCHEMA_CONTEXT}/NewCondition`,
  [ListingCondition.Used]: `${SCHEMA_CONTEXT}/UsedCondition`,
}

const UNSAFE_IN_SCRIPT = /</g
const ESCAPED_LESS_THAN = '\\u003c'

interface ProductInput {
  listing: GradedListing
  url: string
  imageUrls: string[]
  category: string | null
  brand: string | null
  sellerName: string | null
}

function availabilityOf(listing: GradedListing): string {
  if (listing.status !== ListingStatus.Active || listing.quantity < 1) {
    return AVAILABILITY.outOfStock
  }
  return listing.condition === ListingCondition.MadeToOrder
    ? AVAILABILITY.madeToOrder
    : AVAILABILITY.inStock
}

export function productStructuredData({
  listing,
  url,
  imageUrls,
  category,
  brand,
  sellerName,
}: ProductInput): ProductStructuredData {
  return {
    '@context': SCHEMA_CONTEXT,
    '@type': SCHEMA_TYPE.product,
    name: listing.title,
    description: listing.description,
    url,
    image: imageUrls,
    category,
    brand: brand === null ? null : { '@type': SCHEMA_TYPE.brand, name: brand },
    offers: {
      '@type': SCHEMA_TYPE.offer,
      url,
      price: toDecimalAmount(listing.priceMinorUnits, listing.currency),
      priceCurrency: listing.currency.toUpperCase(),
      availability: availabilityOf(listing),
      itemCondition: ITEM_CONDITION[listing.condition],
      seller:
        sellerName === null
          ? null
          : { '@type': SCHEMA_TYPE.seller, name: sellerName },
    },
  }
}

export function serializeStructuredData(data: ProductStructuredData): string {
  return JSON.stringify(data, (_key, value: unknown) =>
    value === null ? undefined : value,
  ).replace(UNSAFE_IN_SCRIPT, ESCAPED_LESS_THAN)
}
