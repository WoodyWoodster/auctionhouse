import { parseDollars } from '@auctionhouse/api-client'
import { useState } from 'react'
import type { SaleExample } from './competitor-fees'

const DEFAULT_AMOUNT = { price: '50', shipping: '8' } as const

export interface SaleExampleState {
  price: string
  shipping: string
  setPrice: (value: string) => void
  setShipping: (value: string) => void
  sale: SaleExample | null
}

function readSale(price: string, shipping: string): SaleExample | null {
  const itemMinorUnits = parseDollars(price)
  const shippingMinorUnits = parseDollars(shipping)
  if (
    itemMinorUnits === null ||
    itemMinorUnits === 0 ||
    shippingMinorUnits === null
  ) {
    return null
  }
  return { itemMinorUnits, shippingMinorUnits }
}

export function useSaleExample(): SaleExampleState {
  const [price, setPrice] = useState<string>(DEFAULT_AMOUNT.price)
  const [shipping, setShipping] = useState<string>(DEFAULT_AMOUNT.shipping)

  return {
    price,
    shipping,
    setPrice,
    setShipping,
    sale: readSale(price, shipping),
  }
}
