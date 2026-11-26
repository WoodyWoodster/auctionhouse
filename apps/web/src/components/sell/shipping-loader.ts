import type { ShippingProfile } from '@auctionhouse/api-client'
import { redirect } from '@tanstack/react-router'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getSellerDashboard } from '#/lib/marketplace/sellers.functions'
import { ROUTES } from '#/lib/site'

export async function requireSellerShipping(
  returnTo: string,
): Promise<ShippingProfile[]> {
  const { seller, shippingProfiles } = requireSignedIn(
    await getSellerDashboard(),
    returnTo,
  )
  if (seller === null) {
    throw redirect({ to: ROUTES.sell })
  }
  return shippingProfiles
}
