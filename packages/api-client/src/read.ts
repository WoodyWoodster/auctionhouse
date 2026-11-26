import {
  AttributeIssue,
  AttributeType,
  type AttributeValue,
  type AttributeValues,
  Currency,
  DeliverySource,
  DriftReason,
  FunnelStage,
  HeldPayoutReason,
  ListingCondition,
  ListingStatus,
  MessageConcern,
  OrderStatus,
  Region,
  ReportReason,
  ReportSource,
  SubOrderStatus,
  TraderStatus,
} from '@auctionhouse/domain'
import { API_PATH } from './api-paths'
import { LISTING_SORT } from './browse'
import { CONVERSATION_SIDE } from './conversations'
import type {
  AccountSuspension,
  AccountToReview,
  Account,
  AttributeProblem,
  BrowseResult,
  Cart,
  CartGroup,
  CartItem,
  CartMerge,
  Catalogue,
  CatalogueAttribute,
  Category,
  ConditionGrade,
  Conversation,
  ConversationMessage,
  ConversationSummary,
  Facet,
  FacetOption,
  Funnel,
  FlaggedMessage,
  FunnelStepCount,
  HeldPayout,
  LedgerDrift,
  Listing,
  ListingImage,
  ListingReport,
  ListingSummary,
  Order,
  OrderDetails,
  OrderLine,
  PostalAddress,
  ReconciliationRun,
  ReviewSummary,
  Sale,
  Seller,
  SellerDebt,
  SellerInDebt,
  SellerListing,
  ShippingProfile,
  Shop,
  ShopReview,
  SubOrder,
  SuspensionLiftResult,
  SuspensionResult,
  TaxJurisdiction,
  Vertical,
  Visitor,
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

function decimal(source: Fields, key: string): number {
  const value = source[key]
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new MalformedResponseError(key)
  }
  return value
}

function optionalDecimal(source: Fields, key: string): number | null {
  return source[key] === null || source[key] === undefined
    ? null
    : decimal(source, key)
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
    width: optionalInteger(source, 'width'),
    height: optionalInteger(source, 'height'),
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
    imageWidth: optionalInteger(source, 'imageWidth'),
    imageHeight: optionalInteger(source, 'imageHeight'),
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

function readSellerDebt(value: unknown): SellerDebt {
  const source = fields(value, 'debt')
  return {
    currency: oneOf(Currency, source, 'currency'),
    owedMinorUnits: integer(source, 'owedMinorUnits'),
  }
}

function readSeller(value: unknown, debts: SellerDebt[]): Seller {
  const source = fields(value, 'seller')
  return {
    id: text(source, 'id'),
    displayName: text(source, 'displayName'),
    traderStatus: oneOf(TraderStatus, source, 'traderStatus'),
    hasStartedPayoutSetup: optionalText(source, 'stripeAccountId') !== null,
    payoutsActive: flag(source, 'transfersActive'),
    debts,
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

function readReviewSummary(value: unknown): ReviewSummary {
  const source = fields(value, 'reviews')
  return {
    count: integer(source, 'count'),
    average: optionalDecimal(source, 'average'),
  }
}

function readShopReview(value: unknown): ShopReview {
  const source = fields(value, 'review')
  return {
    id: text(source, 'id'),
    rating: integer(source, 'rating'),
    body: text(source, 'body'),
    buyerName: text(source, 'buyerName'),
    createdAt: text(source, 'createdAt'),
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
    reviews: readReviewSummary(source.reviews),
  }
}

export function readShopReviewsBody(body: unknown): ShopReview[] {
  return list(fields(body, 'body'), 'reviews', readShopReview)
}

export function readReviewedSubOrderIdsBody(body: unknown): string[] {
  return list(fields(body, 'body'), 'reviewedSubOrderIds', textItem)
}

export function readAccountBody(body: unknown): Account {
  const source = fields(body, 'body')
  return {
    admin: flag(source, 'admin'),
    unreadConversations: integer(source, 'unreadConversations'),
  }
}

function readConversationSummary(value: unknown): ConversationSummary {
  const source = fields(value, 'conversation')
  const conversation = fields(source.conversation, 'conversation')
  const side = oneOf(CONVERSATION_SIDE, source, 'side')
  return {
    id: text(conversation, 'id'),
    listingId: text(conversation, 'listingId'),
    listingTitle: text(source, 'listingTitle'),
    otherPartyName:
      side === CONVERSATION_SIDE.buyer
        ? text(source, 'sellerName')
        : text(source, 'buyerName'),
    lastMessage: optionalText(source, 'lastMessage'),
    lastMessageAt: text(conversation, 'lastMessageAt'),
    side,
    unread: flag(source, 'unread'),
  }
}

export function readConversationsBody(body: unknown): ConversationSummary[] {
  return list(fields(body, 'body'), 'conversations', readConversationSummary)
}

export function readConversationIdBody(body: unknown): string {
  return text(fields(fields(body, 'body').conversation, 'conversation'), 'id')
}

export function readConversationBody(body: unknown): Conversation {
  const source = fields(body, 'body')
  const conversation = fields(source.conversation, 'conversation')
  const buyerId = text(conversation, 'buyerId')
  return {
    id: text(conversation, 'id'),
    listingId: text(conversation, 'listingId'),
    sellerId: text(conversation, 'sellerId'),
    side: oneOf(CONVERSATION_SIDE, source, 'side'),
    messages: list(source, 'messages', (value): ConversationMessage => {
      const message = fields(value, 'message')
      return {
        id: text(message, 'id'),
        sentBy:
          text(message, 'senderId') === buyerId
            ? CONVERSATION_SIDE.buyer
            : CONVERSATION_SIDE.seller,
        body: text(message, 'body'),
        createdAt: text(message, 'createdAt'),
        held: message.held === true,
        paymentWarning: message.paymentWarning === true,
      }
    }),
  }
}

function readListingReport(value: unknown): ListingReport {
  const source = fields(value, 'report')
  const report = fields(source.report, 'report')
  return {
    id: text(report, 'id'),
    listingId: text(report, 'listingId'),
    listingTitle: text(source, 'listingTitle'),
    listingStatus: oneOf(ListingStatus, source, 'listingStatus'),
    sellerName: text(source, 'sellerName'),
    source: oneOf(ReportSource, report, 'source'),
    reason: oneOf(ReportReason, report, 'reason'),
    details: text(report, 'details'),
    createdAt: text(report, 'createdAt'),
  }
}

export function readListingReportsBody(body: unknown): ListingReport[] {
  return list(fields(body, 'body'), 'reports', readListingReport)
}

function readConcern(value: unknown): MessageConcern {
  const match = Object.values(MessageConcern).find(
    (concern) => concern === value,
  )
  if (match === undefined) {
    throw new MalformedResponseError('concern')
  }
  return match
}

function readFlaggedMessage(value: unknown): FlaggedMessage {
  const source = fields(value, 'message')
  return {
    messageId: text(source, 'messageId'),
    body: text(source, 'body'),
    senderName: text(source, 'senderName'),
    listingId: text(source, 'listingId'),
    listingTitle: text(source, 'listingTitle'),
    concerns: list(source, 'concerns', readConcern),
    held: source.held === true,
    sentAt: text(source, 'sentAt'),
  }
}

function readAccountSuspension(value: unknown): AccountSuspension {
  const source = fields(value, 'suspension')
  return {
    id: text(source, 'id'),
    statementOfReasons: text(source, 'statementOfReasons'),
    suspendedByName: text(source, 'suspendedByName'),
    suspendedAt: text(source, 'suspendedAt'),
    liftedByName: optionalText(source, 'liftedByName'),
    liftNote: optionalText(source, 'liftNote'),
    liftedAt: optionalText(source, 'liftedAt'),
  }
}

function readAccountToReview(value: unknown): AccountToReview {
  const source = fields(value, 'account')
  return {
    userId: text(source, 'userId'),
    name: text(source, 'name'),
    email: text(source, 'email'),
    staff: flag(source, 'staff'),
    heldMessages: integer(source, 'heldMessages'),
    removedListings: integer(source, 'removedListings'),
    suspension:
      source.suspension === null
        ? null
        : readAccountSuspension(source.suspension),
    pastSuspensions: list(source, 'pastSuspensions', readAccountSuspension),
  }
}

export function readAccountsToReviewBody(body: unknown): AccountToReview[] {
  return list(fields(body, 'body'), 'accounts', readAccountToReview)
}

export function readAccountToReviewBody(body: unknown): AccountToReview {
  return readAccountToReview(fields(body, 'body').account)
}

export function readSuspensionResultBody(body: unknown): SuspensionResult {
  const source = fields(body, 'body')
  return {
    hiddenListings: integer(source, 'hiddenListings'),
    refundedOrders: integer(source, 'refundedOrders'),
    refundsPending: integer(source, 'refundsPending'),
  }
}

export function readSuspensionLiftResultBody(
  body: unknown,
): SuspensionLiftResult {
  return {
    restoredListings: integer(fields(body, 'body'), 'restoredListings'),
  }
}

export function readFlaggedMessagesBody(body: unknown): FlaggedMessage[] {
  return list(fields(body, 'body'), 'messages', readFlaggedMessage)
}

function readHeldPayout(value: unknown): HeldPayout {
  const source = fields(value, 'subOrder')
  return {
    subOrderId: text(source, 'subOrderId'),
    sellerName: text(source, 'sellerName'),
    buyerName: text(source, 'buyerName'),
    amountMinorUnits: integer(source, 'amountMinorUnits'),
    currency: oneOf(Currency, source, 'currency'),
    reason: oneOf(HeldPayoutReason, source, 'reason'),
    problemDescription: optionalText(source, 'problemDescription'),
    problemReportedAt: optionalText(source, 'problemReportedAt'),
    deliveredAt: optionalText(source, 'deliveredAt'),
  }
}

export function readHeldPayoutsBody(body: unknown): HeldPayout[] {
  return list(fields(body, 'body'), 'subOrders', readHeldPayout)
}

function readTaxJurisdiction(value: unknown): TaxJurisdiction {
  const source = fields(value, 'jurisdiction')
  return {
    country: text(source, 'country'),
    state: optionalText(source, 'state'),
    orderCount: integer(source, 'orderCount'),
    salesMinorUnits: integer(source, 'salesMinorUnits'),
    share: decimal(source, 'share'),
    nearingThreshold: flag(source, 'nearingThreshold'),
  }
}

export function readTaxJurisdictionsBody(body: unknown): TaxJurisdiction[] {
  return list(fields(body, 'body'), 'jurisdictions', readTaxJurisdiction)
}

function readSellerInDebt(value: unknown): SellerInDebt {
  const source = fields(value, 'debt')
  return {
    ...readSellerDebt(value),
    sellerId: text(source, 'sellerId'),
    sellerName: text(source, 'sellerName'),
    lastChangedAt: optionalText(source, 'lastChangedAt'),
  }
}

export function readSellersInDebtBody(body: unknown): SellerInDebt[] {
  return list(fields(body, 'body'), 'debts', readSellerInDebt)
}

function readLedgerDrift(value: unknown): LedgerDrift {
  const source = fields(value, 'drift')
  return {
    sourceId: text(source, 'sourceId'),
    reason: oneOf(DriftReason, source, 'reason'),
    providerMinorUnits: integer(source, 'providerMinorUnits'),
    ledgerMinorUnits: integer(source, 'ledgerMinorUnits'),
  }
}

function readReconciliationRun(value: unknown): ReconciliationRun {
  const source = fields(value, 'run')
  return {
    id: text(source, 'id'),
    windowStart: text(source, 'windowStart'),
    windowEnd: text(source, 'windowEnd'),
    transactionCount: integer(source, 'transactionCount'),
    driftCount: integer(source, 'driftCount'),
    drift: list(source, 'drift', readLedgerDrift),
    feesMinorUnits: integer(source, 'feesMinorUnits'),
    unattributedFeesMinorUnits: integer(source, 'unattributedFeesMinorUnits'),
    createdAt: text(source, 'createdAt'),
  }
}

export function readReconciliationRunsBody(body: unknown): ReconciliationRun[] {
  return list(fields(body, 'body'), 'runs', readReconciliationRun)
}

export function readListingBody(body: unknown): Listing {
  return readListing(fields(body, 'body').listing)
}

export function readCreatedListingIdBody(body: unknown): string {
  return text(fields(fields(body, 'body').listing, 'listing'), 'id')
}

export function readSellerListingsBody(body: unknown): SellerListing[] {
  return list(fields(body, 'body'), 'listings', (value) => ({
    ...readListing(value),
    removalReason: optionalText(fields(value, 'listing'), 'removalReason'),
  }))
}

export function readListingImageBody(body: unknown): ListingImage {
  return readListingImage(fields(body, 'body').image)
}

export function readSellerBody(body: unknown): Seller | null {
  const source = fields(body, 'body')
  return source.seller === null
    ? null
    : readSeller(source.seller, list(source, 'debts', readSellerDebt))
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

export function readCartMergeBody(body: unknown): CartMerge {
  const merged = fields(fields(body, 'body').merged, 'merged')
  return {
    cart: readCartBody(body),
    addedListingIds: list(merged, 'addedListingIds', textItem),
    droppedListingIds: list(merged, 'droppedListingIds', textItem),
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

function readFunnelStep(value: unknown): FunnelStepCount {
  const source = fields(value, 'step')
  return {
    stage: oneOf(FunnelStage, source, 'stage'),
    count: integer(source, 'count'),
  }
}

export function readFunnelBody(body: unknown): Funnel {
  const source = fields(fields(body, 'body').funnel, 'funnel')
  return {
    days: integer(source, 'days'),
    buyer: list(source, 'buyer', readFunnelStep),
    seller: list(source, 'seller', readFunnelStep),
  }
}

export function readVisitorBody(body: unknown): Visitor {
  const source = fields(body, 'body')
  const visitor = fields(source.visitor, 'visitor')
  const regions = list(source, 'regions', (value) =>
    list(fields(value, 'region'), 'shipToCountries', (country) =>
      typeof country === 'string' ? country : '',
    ),
  )
  return {
    country: optionalText(visitor, 'country'),
    servedByRegion: optionalText(visitor, 'region') !== null,
    shipToCountries: [...new Set(regions.flat())].filter(
      (country) => country !== '',
    ),
  }
}
