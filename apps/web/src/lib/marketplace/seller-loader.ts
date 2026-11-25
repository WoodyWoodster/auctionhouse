import { redirect } from '@tanstack/react-router'
import { requireSignedIn } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'
import { getSellerDashboard } from './sellers.functions'
import type { Seller, SellerListing } from '@auctionhouse/api-client'

export interface SellerProgress {
  seller: Seller
  listings: readonly SellerListing[]
}

export async function requireSeller(returnTo: string): Promise<SellerProgress> {
  const { seller, listings } = requireSignedIn(
    await getSellerDashboard(),
    returnTo,
  )
  if (seller === null) {
    throw redirect({ to: ROUTES.sell })
  }
  return { seller, listings }
}
