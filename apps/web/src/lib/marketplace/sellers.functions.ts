import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { getAuthed } from './api.server'
import { readListingsBody, readSalesBody, readSellerBody } from './read'
import type { Authed, SellerDashboard, SellerSales } from './types'

export const getSellerDashboard = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Authed<SellerDashboard>> => {
    const [seller, listings] = await Promise.all([
      getAuthed(API_PATH.seller, readSellerBody),
      getAuthed(API_PATH.sellerListings, readListingsBody),
    ])
    if (!seller.signedIn || !listings.signedIn) {
      return { signedIn: false }
    }
    return {
      signedIn: true,
      value: { seller: seller.value, listings: listings.value },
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
      value: { isSeller: seller.value !== null, sales: sales.value },
    }
  },
)
