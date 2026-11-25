import {
  Currency,
  ListingCondition,
  ListingStatus,
  OrderStatus,
  SubOrderStatus,
  TraderStatus,
} from '@auctionhouse/domain'
import { API_PATH } from './api-paths'
import type {
  Cart,
  CartGroup,
  CartItem,
  Listing,
  ListingImage,
  ListingSummary,
  Order,
  OrderDetails,
  OrderLine,
  Sale,
  Seller,
  SubOrder,
} from './types'

const SECURE_PROTOCOL = 'https:'
const IMAGE_PATH_PREFIX = `${API_PATH.images}/`

export class MalformedResponseError extends Error {
  constructor(field: string) {
    super(`API response has an unexpected ${field}`)
  }
}

type Fields = Record<string, unknown>

function isFields(value: unknown): value is Fields {
  return typeof value === 'object' && value !== null
}

function fields(value: unknown, name: string): Fields {
  if (!isFields(value)) {
    throw new MalformedResponseError(name)
  }
  return value
}

function text(source: Fields, key: string): string {
  const value = source[key]
  if (typeof value !== 'string') {
    throw new MalformedResponseError(key)
  }
  return value
}

function optionalText(source: Fields, key: string): string | null {
  return source[key] === null || source[key] === undefined
    ? null
    : text(source, key)
}

function integer(source: Fields, key: string): number {
  const value = source[key]
  if (typeof value !== 'number' || !Number.isSafeInteger(value)) {
    throw new MalformedResponseError(key)
  }
  return value
}

function flag(source: Fields, key: string): boolean {
  const value = source[key]
  if (typeof value !== 'boolean') {
    throw new MalformedResponseError(key)
  }
  return value
}

function oneOf<Value extends string>(
  allowed: Readonly<Record<string, Value>>,
  source: Fields,
  key: string,
): Value {
  const value = source[key]
  const match = Object.values(allowed).find((candidate) => candidate === value)
  if (match === undefined) {
    throw new MalformedResponseError(key)
  }
  return match
}

function list<Item>(
  source: Fields,
  key: string,
  readItem: (value: unknown) => Item,
): Item[] {
  const value = source[key]
  if (!Array.isArray(value)) {
    throw new MalformedResponseError(key)
  }
  return value.map(readItem)
}

function imagePath(url: string, key: string): string {
  if (!url.startsWith(IMAGE_PATH_PREFIX)) {
    throw new MalformedResponseError(key)
  }
  return url
}

function readListingImage(value: unknown): ListingImage {
  const source = fields(value, 'image')
  return {
    url: imagePath(text(source, 'url'), 'url'),
    position: integer(source, 'position'),
  }
}

function readListingSummary(source: Fields): ListingSummary {
  return {
    id: text(source, 'id'),
    title: text(source, 'title'),
    description: text(source, 'description'),
    condition: oneOf(ListingCondition, source, 'condition'),
    status: oneOf(ListingStatus, source, 'status'),
    currency: oneOf(Currency, source, 'currency'),
    priceMinorUnits: integer(source, 'priceMinorUnits'),
    shippingMinorUnits: integer(source, 'shippingMinorUnits'),
    quantity: integer(source, 'quantity'),
  }
}

function readListing(value: unknown): Listing {
  const source = fields(value, 'listing')
  return {
    ...readListingSummary(source),
    images: list(source, 'images', readListingImage),
  }
}

function readCartItem(value: unknown): CartItem {
  const source = fields(value, 'item')
  const imageUrl = optionalText(source, 'imageUrl')
  return {
    listing: readListingSummary(fields(source.listing, 'listing')),
    imageUrl: imageUrl === null ? null : imagePath(imageUrl, 'imageUrl'),
    reserved: flag(source, 'reserved'),
    purchasable: flag(source, 'purchasable'),
  }
}

function readCartGroup(value: unknown): CartGroup {
  const source = fields(value, 'group')
  return {
    sellerId: text(source, 'sellerId'),
    sellerName: text(source, 'sellerName'),
    items: list(source, 'items', readCartItem),
    itemsMinorUnits: integer(source, 'itemsMinorUnits'),
    shippingMinorUnits: integer(source, 'shippingMinorUnits'),
  }
}

function readSeller(value: unknown): Seller {
  const source = fields(value, 'seller')
  return {
    id: text(source, 'id'),
    displayName: text(source, 'displayName'),
    traderStatus: oneOf(TraderStatus, source, 'traderStatus'),
    hasStartedPayoutSetup: optionalText(source, 'stripeAccountId') !== null,
    payoutsActive: flag(source, 'transfersActive'),
  }
}

function readOrder(value: unknown): Order {
  const source = fields(value, 'order')
  return {
    id: text(source, 'id'),
    status: oneOf(OrderStatus, source, 'status'),
    currency: oneOf(Currency, source, 'currency'),
    totalMinorUnits: integer(source, 'totalMinorUnits'),
    createdAt: text(source, 'createdAt'),
  }
}

function readSubOrder(value: unknown): SubOrder {
  const source = fields(value, 'subOrder')
  return {
    id: text(source, 'id'),
    orderId: text(source, 'orderId'),
    status: oneOf(SubOrderStatus, source, 'status'),
    itemsMinorUnits: integer(source, 'itemsMinorUnits'),
    shippingMinorUnits: integer(source, 'shippingMinorUnits'),
    commissionMinorUnits: integer(source, 'commissionMinorUnits'),
    sellerTransferMinorUnits: integer(source, 'sellerTransferMinorUnits'),
    trackingNumber: optionalText(source, 'trackingNumber'),
    createdAt: text(source, 'createdAt'),
  }
}

function readOrderLine(value: unknown): OrderLine {
  const source = fields(value, 'line')
  return {
    id: text(source, 'id'),
    subOrderId: text(source, 'subOrderId'),
    listingId: text(source, 'listingId'),
    title: text(source, 'titleSnapshot'),
    quantity: integer(source, 'quantity'),
    unitPriceMinorUnits: integer(source, 'unitPriceMinorUnits'),
  }
}

function readSale(value: unknown): Sale {
  const source = fields(value, 'sale')
  return {
    subOrder: readSubOrder(source.subOrder),
    lines: list(source, 'lines', readOrderLine),
  }
}

export function readListingBody(body: unknown): Listing {
  return readListing(fields(body, 'body').listing)
}

export function readCreatedListingIdBody(body: unknown): string {
  return text(fields(fields(body, 'body').listing, 'listing'), 'id')
}

export function readListingsBody(body: unknown): Listing[] {
  return list(fields(body, 'body'), 'listings', readListing)
}

export function readListingImageBody(body: unknown): ListingImage {
  return readListingImage(fields(body, 'body').image)
}

export function readSellerBody(body: unknown): Seller | null {
  const { seller } = fields(body, 'body')
  return seller === null ? null : readSeller(seller)
}

export function readOrdersBody(body: unknown): Order[] {
  return list(fields(body, 'body'), 'orders', readOrder)
}

export function readOrderDetailsBody(body: unknown): OrderDetails {
  const source = fields(body, 'body')
  return {
    order: readOrder(source.order),
    subOrders: list(source, 'subOrders', readSubOrder),
    lines: list(source, 'lines', readOrderLine),
  }
}

export function readSalesBody(body: unknown): Sale[] {
  return list(fields(body, 'body'), 'subOrders', readSale)
}

export function readCartBody(body: unknown): Cart {
  const source = fields(fields(body, 'body').cart, 'cart')
  return {
    groups: list(source, 'groups', readCartGroup),
    itemCount: integer(source, 'itemCount'),
    purchasableCount: integer(source, 'purchasableCount'),
    totalMinorUnits: integer(source, 'totalMinorUnits'),
  }
}

export function readRedirectUrlBody(body: unknown): string {
  const url = text(fields(body, 'body'), 'url')
  if (!URL.canParse(url) || new URL(url).protocol !== SECURE_PROTOCOL) {
    throw new MalformedResponseError('url')
  }
  return url
}

export function readPayableBody(body: unknown): boolean {
  return flag(fields(body, 'body'), 'payable')
}

export function readErrorCode(body: unknown): string | null {
  return isFields(body) && typeof body.error === 'string' ? body.error : null
}
