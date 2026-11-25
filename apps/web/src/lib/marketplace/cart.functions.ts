import { createServerFn } from '@tanstack/react-start'
import { API_PATH } from '@auctionhouse/api-client'
import { getAuthed } from './api.server'
import {
  type CartLinkFailure,
  type CartLinkSearch,
  readCartLinkSearch,
} from './cart-link'
import { addListingsToCart } from './cart-link.server'
import { readCartBody } from '@auctionhouse/api-client'
import type { Authed, Cart } from '@auctionhouse/api-client'

export const getCart = createServerFn({ method: 'GET' }).handler(
  (): Promise<Authed<Cart>> => getAuthed(API_PATH.cart, readCartBody),
)

export const addCartLinkListings = createServerFn({ method: 'POST' })
  .validator((search: CartLinkSearch) => readCartLinkSearch({ ...search }))
  .handler(
    ({ data }): Promise<Authed<CartLinkFailure[]>> =>
      addListingsToCart(data.listing),
  )
