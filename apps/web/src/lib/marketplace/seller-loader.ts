import { redirect } from '@tanstack/react-router'
import { requireSignedIn } from '#/lib/auth/redirect'
import { ROUTES } from '#/lib/site'
import { getSellerDashboard } from './sellers.functions'
import type { Seller } from '@auctionhouse/api-client'

export async function requireSeller(returnTo: string): Promise<Seller> {
  const { seller } = requireSignedIn(await getSellerDashboard(), returnTo)
  if (seller === null) {
    throw redirect({ to: ROUTES.sell })
  }
  return seller
}
