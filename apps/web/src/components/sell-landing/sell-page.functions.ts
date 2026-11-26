import { createServerFn } from '@tanstack/react-start'
import {
  API_PATH,
  gradeListings,
  readSalesBody,
  readSellerBody,
  readSellerListingsBody,
  readShippingProfilesBody,
} from '@auctionhouse/api-client'
import { getAuthed } from '#/lib/marketplace/api.server'
import { loadCatalogue } from '#/lib/marketplace/catalogue.server'
import { SELL_VIEW, type SellPage } from './sell-page'

function landing(signedIn: boolean): SellPage {
  return { view: SELL_VIEW.landing, signedIn }
}

export const getSellPage = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SellPage> => {
    const seller = await getAuthed(API_PATH.seller, readSellerBody)
    if (!seller.signedIn) {
      return landing(false)
    }
    if (seller.value === null) {
      return landing(true)
    }
    const [listings, shippingProfiles, sales, catalogue] = await Promise.all([
      getAuthed(API_PATH.sellerListings, readSellerListingsBody),
      getAuthed(API_PATH.shippingProfiles, readShippingProfilesBody),
      getAuthed(API_PATH.sellerSales, readSalesBody),
      loadCatalogue(),
    ])
    if (!listings.signedIn || !shippingProfiles.signedIn || !sales.signedIn) {
      return landing(false)
    }
    return {
      view: SELL_VIEW.dashboard,
      seller: seller.value,
      listings: gradeListings(catalogue, listings.value),
      catalogue,
      shippingProfiles: shippingProfiles.value,
      sales: sales.value,
    }
  },
)
