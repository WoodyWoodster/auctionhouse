import type { BrowseFilters } from '@auctionhouse/api-client'
import type { BrowseScope } from '@/features/browse/browse-query'

const PRIVATE = 'private'

export const QUERY_KEY = {
  catalogue: ['catalogue'] as const,
  browse: (scope: BrowseScope, filters: BrowseFilters) =>
    ['browse', scope, filters] as const,
  listing: (id: string) => ['listing', id] as const,
  shop: (id: string) => ['shop', id] as const,
  shopReviews: (id: string) => ['shop', id, 'reviews'] as const,
  private: [PRIVATE] as const,
  account: [PRIVATE, 'account'] as const,
  cart: [PRIVATE, 'cart'] as const,
  orders: [PRIVATE, 'orders'] as const,
  order: (id: string) => [PRIVATE, 'orders', id] as const,
  reviewed: (subOrderIds: readonly string[]) =>
    [PRIVATE, 'reviewed', ...subOrderIds] as const,
  conversations: [PRIVATE, 'conversations'] as const,
  conversation: (id: string) => [PRIVATE, 'conversations', id] as const,
  seller: [PRIVATE, 'seller'] as const,
  sellerListings: [PRIVATE, 'seller', 'listings'] as const,
  sellerSales: [PRIVATE, 'seller', 'sales'] as const,
} as const
