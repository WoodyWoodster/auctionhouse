import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from '@auctionhouse/api-client'
import { getAuthed } from './api.server'
import { gradeListings } from '@auctionhouse/api-client'
import { loadCatalogue } from './catalogue.server'
import {
  readSalesBody,
  readSellerBody,
  readSellerListingsBody,
  readShippingProfilesBody,
} from '@auctionhouse/api-client'
import type { Authed, SellerDashboard, SellerSales } from '@auctionhouse/api-client'

export const getSellerDashboard = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Authed<SellerDashboard>> => {
    const [seller, listings, shippingProfiles, catalogue] = await Promise.all([
      getAuthed(API_PATH.seller, readSellerBody),
      getAuthed(API_PATH.sellerListings, readSellerListingsBody),
      getAuthed(API_PATH.shippingProfiles, readShippingProfilesBody),
      loadCatalogue(),
    ])
    if (!seller.signedIn || !listings.signedIn || !shippingProfiles.signedIn) {
      return { signedIn: false }
    }
    return {
      signedIn: true,
      value: {
        seller: seller.value,
        listings: gradeListings(catalogue, listings.value),
        catalogue,
        shippingProfiles: shippingProfiles.value,
      },
    }
  },
)

export const getSellerSales = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Authed<SellerSales>> => {
    const [seller, sales] = await Promise.all([
      getAuthed(API_PATH.seller, readSellerBody),
      getAuthed(API_PATH.sellerSales, readSalesBody),
    ])
    if (!seller.signedIn || !sales.signedIn) {
      return { signedIn: false }
    }
    return {
      signedIn: true,
      value: {
        isSeller: seller.value !== null,
        debts: seller.value?.debts ?? [],
        sales: sales.value,
      },
    }
  },
)
