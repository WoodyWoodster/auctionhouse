import {
  AttributeIssue,
  AttributeType,
  type AttributeValue,
  type AttributeValues,
  Currency,
  DeliverySource,
  ListingCondition,
  ListingStatus,
  OrderStatus,
  Region,
  SubOrderStatus,
  TraderStatus,
} from '@auctionhouse/domain'
import { API_PATH } from './api-paths'
import { LISTING_SORT } from './browse'
import type {
  AttributeProblem,
  BrowseResult,
  Cart,
  CartGroup,
  CartItem,
  Catalogue,
  CatalogueAttribute,
  Category,
  ConditionGrade,
  Facet,
  FacetOption,
  Listing,
  ListingImage,
  ListingSummary,
  Order,
  OrderDetails,
  OrderLine,
  PostalAddress,
  Sale,
  Seller,
  ShippingProfile,
  Shop,
  SubOrder,
  Vertical,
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

function optionalInteger(source: Fields, key: string): number | null {
  return source[key] === null || source[key] === undefined
    ? null
    : integer(source, key)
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

function optionalOneOf<Value extends string>(
  allowed: Readonly<Record<string, Value>>,
  source: Fields,
  key: string,
): Value | null {
  return source[key] === null || source[key] === undefined
    ? null
    : oneOf(allowed, source, key)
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

function isAttributeValue(value: unknown): value is AttributeValue {
  return (
    typeof value === 'string' ||
    (typeof value === 'number' && Number.isFinite(value))
  )
}

function attributeValues(source: Fields, key: string): AttributeValues {
  const values: Record<string, AttributeValue> = {}
  for (const [name, value] of Object.entries(fields(source[key], key))) {
    if (!isAttributeValue(value)) {
      throw new MalformedResponseError(key)
    }
    values[name] = value
  }
  return values
}

function textItem(value: unknown): string {
  if (typeof value !== 'string') {
    throw new MalformedResponseError('option')
  }
  return value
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
    sellerId: text(source, 'sellerId'),
    title: text(source, 'title'),
    description: text(source, 'description'),
    verticalId: text(source, 'verticalId'),
    categoryId: text(source, 'categoryId'),
    condition: oneOf(ListingCondition, source, 'condition'),
    conditionGrade: text(source, 'conditionGrade'),
    attributes: attributeValues(source, 'attributes'),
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

function readPostalAddress(value: unknown): PostalAddress {
  const source = fields(value, 'shipTo')
  return {
    name: text(source, 'name'),
    line1: text(source, 'line1'),
    line2: optionalText(source, 'line2'),
    city: text(source, 'city'),
    state: optionalText(source, 'state'),
    postalCode: text(source, 'postalCode'),
    country: text(source, 'country'),
  }
}

function readDeliveryAddress(source: Fields): PostalAddress | null {
  const name = optionalText(source, 'shippingName')
  const line1 = optionalText(source, 'shippingLine1')
  const city = optionalText(source, 'shippingCity')
  const postalCode = optionalText(source, 'shippingPostalCode')
  const country = optionalText(source, 'shippingCountry')
  if (!name || !line1 || !city || !postalCode || !country) {
    return null
  }
  return {
    name,
    line1,
    line2: optionalText(source, 'shippingLine2'),
    city,
    state: optionalText(source, 'shippingState'),
    postalCode,
    country,
  }
}

function readOrder(value: unknown): Order {
  const source = fields(value, 'order')
  return {
    id: text(source, 'id'),
    status: oneOf(OrderStatus, source, 'status'),
    currency: oneOf(Currency, source, 'currency'),
    totalMinorUnits: integer(source, 'totalMinorUnits'),
    deliveryAddress: readDeliveryAddress(source),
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
    shippedAt: optionalText(source, 'shippedAt'),
    deliveredAt: optionalText(source, 'deliveredAt'),
    deliverySource: optionalOneOf(DeliverySource, source, 'deliverySource'),
    problemReportedAt: optionalText(source, 'problemReportedAt'),
    problemDescription: optionalText(source, 'problemDescription'),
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
    shipTo:
      source.shipTo === null || source.shipTo === undefined
        ? null
        : readPostalAddress(source.shipTo),
  }
}

function readVertical(value: unknown): Vertical {
  const source = fields(value, 'vertical')
  return {
    id: text(source, 'id'),
    name: text(source, 'name'),
    description: text(source, 'description'),
    declaration: optionalText(source, 'declaration'),
    minPhotos: integer(source, 'minPhotos'),
  }
}

function readCategory(value: unknown): Category {
  const source = fields(value, 'category')
  return {
    id: text(source, 'id'),
    verticalId: text(source, 'verticalId'),
    parentId: optionalText(source, 'parentId'),
    name: text(source, 'name'),
  }
}

function readConditionGrade(value: unknown): ConditionGrade {
  const source = fields(value, 'conditionGrade')
  return {
    id: text(source, 'id'),
    verticalId: text(source, 'verticalId'),
    label: text(source, 'label'),
    description: text(source, 'description'),
    condition: oneOf(ListingCondition, source, 'condition'),
  }
}

function readCatalogueAttribute(value: unknown): CatalogueAttribute {
  const source = fields(value, 'attribute')
  return {
    verticalId: text(source, 'verticalId'),
    categoryId: optionalText(source, 'categoryId'),
    key: text(source, 'key'),
    label: text(source, 'label'),
    type: oneOf(AttributeType, source, 'type'),
    required: flag(source, 'required'),
    facetable: flag(source, 'facetable'),
    options:
      source.options === null || source.options === undefined
        ? null
        : list(source, 'options', textItem),
    unit: optionalText(source, 'unit'),
    min: optionalInteger(source, 'min'),
    max: optionalInteger(source, 'max'),
  }
}

function readFacetOption(value: unknown): FacetOption {
  const source = fields(value, 'option')
  return { value: text(source, 'value'), count: integer(source, 'count') }
}

function readFacet(value: unknown): Facet {
  const source = fields(value, 'facet')
  return {
    key: text(source, 'key'),
    label: text(source, 'label'),
    type: oneOf(AttributeType, source, 'type'),
    unit: optionalText(source, 'unit'),
    options: list(source, 'options', readFacetOption),
  }
}

function readAttributeProblem(value: unknown): AttributeProblem {
  const source = fields(value, 'problem')
  return {
    key: text(source, 'key'),
    issue: oneOf(AttributeIssue, source, 'issue'),
  }
}

function readShippingProfile(value: unknown): ShippingProfile {
  const source = fields(value, 'shippingProfile')
  return {
    id: text(source, 'id'),
    name: text(source, 'name'),
    priceMinorUnits: integer(source, 'priceMinorUnits'),
  }
}

export function readShippingProfilesBody(body: unknown): ShippingProfile[] {
  return list(fields(body, 'body'), 'shippingProfiles', readShippingProfile)
}

export function readShippingProfileBody(body: unknown): ShippingProfile {
  return readShippingProfile(fields(body, 'body').shippingProfile)
}

export function readCatalogueBody(body: unknown): Catalogue {
  const source = fields(fields(body, 'body').catalogue, 'catalogue')
  return {
    verticals: list(source, 'verticals', readVertical),
    categories: list(source, 'categories', readCategory),
    conditionGrades: list(source, 'conditionGrades', readConditionGrade),
    attributes: list(source, 'attributes', readCatalogueAttribute),
  }
}

export function readBrowseBody(body: unknown): BrowseResult {
  const source = fields(body, 'body')
  return {
    listings: list(source, 'listings', readListing),
    total: integer(source, 'total'),
    page: integer(source, 'page'),
    pageSize: integer(source, 'pageSize'),
    sort: oneOf(LISTING_SORT, source, 'sort'),
    facets: list(source, 'facets', readFacet),
  }
}

export function readShopBody(body: unknown): Shop {
  const source = fields(fields(body, 'body').shop, 'shop')
  return {
    id: text(source, 'id'),
    displayName: text(source, 'displayName'),
    region: oneOf(Region, source, 'region'),
    traderStatus: oneOf(TraderStatus, source, 'traderStatus'),
    createdAt: text(source, 'createdAt'),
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

export function readMessageType(body: unknown): string | null {
  return isFields(body) && typeof body.type === 'string' ? body.type : null
}

export function readErrorDetails(body: unknown): unknown {
  return isFields(body) ? (body.details ?? null) : null
}

export function readAttributeProblems(details: unknown): AttributeProblem[] {
  try {
    return list(fields(details, 'details'), 'problems', readAttributeProblem)
  } catch {
    return []
  }
}

export function readMinPhotos(details: unknown): number | null {
  if (!isFields(details)) {
    return null
  }
  const { minPhotos } = details
  return typeof minPhotos === 'number' && Number.isSafeInteger(minPhotos)
    ? minPhotos
    : null
}
