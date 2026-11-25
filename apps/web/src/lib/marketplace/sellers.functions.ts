import { ListingStatus } from '@auctionhouse/domain'
import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from './api-paths'
import { findPublic, getAuthed } from './api.server'
import {
  readListingBody,
  readSalesBody,
  readSellerBody,
  readSellerListingsBody,
} from './read'
import type {
  Authed,
  SellerDashboard,
  SellerListing,
  SellerSales,
} from './types'

async function withPublishedPhotos(
  listing: SellerListing,
): Promise<SellerListing> {
  if (listing.images !== null || listing.status !== ListingStatus.Active) {
    return listing
  }
  const published = await findPublic(
    API_PATH.listing(listing.id),
    readListingBody,
  )
  return published === null ? listing : { ...listing, images: published.images }
}

export const getSellerDashboard = createServerFn({ method: 'GET' }).handler(
  async (): Promise<Authed<SellerDashboard>> => {
    const [seller, listings] = await Promise.all([
      getAuthed(API_PATH.seller, readSellerBody),
      getAuthed(API_PATH.sellerListings, readSellerListingsBody),
    ])
    if (!seller.signedIn || !listings.signedIn) {
      return { signedIn: false }
    }
    return {
      signedIn: true,
      value: {
        seller: seller.value,
        listings: await Promise.all(listings.value.map(withPublishedPhotos)),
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
      value: { isSeller: seller.value !== null, sales: sales.value },
    }
  },
)
