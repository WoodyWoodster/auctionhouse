import type {
  Catalogue,
  GradedSellerListing,
  Sale,
  Seller,
  ShippingProfile,
} from '@auctionhouse/api-client'

export const SELL_VIEW = {
  landing: 'landing',
  dashboard: 'dashboard',
} as const

export interface SellLandingPage {
  view: typeof SELL_VIEW.landing
  signedIn: boolean
}

export interface SellDashboardPage {
  view: typeof SELL_VIEW.dashboard
  seller: Seller
  listings: GradedSellerListing[]
  catalogue: Catalogue
  shippingProfiles: ShippingProfile[]
  sales: Sale[]
}

export type SellPage = SellLandingPage | SellDashboardPage
