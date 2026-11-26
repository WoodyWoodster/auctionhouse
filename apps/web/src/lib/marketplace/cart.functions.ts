import { createServerFn } from '@tanstack/react-start'
import { API_PATH, readCartBody } from '@auctionhouse/api-client'
import type { Cart } from '@auctionhouse/api-client'
import { getPublic } from './api.server'
import {
  type CartLinkFailure,
  type CartLinkSearch,
  readCartLinkSearch,
} from './cart-link'
import { addListingsToCart } from './cart-link.server'

export const getCart = createServerFn({ method: 'GET' }).handler(
  (): Promise<Cart> => getPublic(API_PATH.cart, readCartBody),
)

export const addCartLinkListings = createServerFn({ method: 'POST' })
  .validator((search: CartLinkSearch) => readCartLinkSearch({ ...search }))
  .handler(
    ({ data }): Promise<CartLinkFailure[]> => addListingsToCart(data.listing),
  )
