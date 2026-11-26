import type {
  AttributeDefinition,
  AttributeIssue,
  AttributeType,
  AttributeValues,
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
import type { ListingSort } from './browse'
import type { ConversationSide } from './conversations'

export interface ListingImage {
  url: string
  position: number
  width: number | null
  height: number | null
}

export interface ListingSummary {
  id: string
  sellerId: string
  title: string
  description: string
  verticalId: string
  categoryId: string
  condition: ListingCondition
  conditionGrade: string
  attributes: AttributeValues
  status: ListingStatus
  currency: Currency
  priceMinorUnits: number
  shippingMinorUnits: number
  quantity: number
}

export interface Listing extends ListingSummary {
  images: ListingImage[]
}

export interface GradedListing extends Listing {
  conditionLabel: string
}

export interface Vertical {
  id: string
  name: string
  description: string
  declaration: string | null
  minPhotos: number
}

export interface Category {
  id: string
  verticalId: string
  parentId: string | null
  name: string
}

export interface ConditionGrade {
  id: string
  verticalId: string
  label: string
  description: string
  condition: ListingCondition
}

export interface CatalogueAttribute extends AttributeDefinition {
  verticalId: string
}

export interface Catalogue {
  verticals: Vertical[]
  categories: Category[]
  conditionGrades: ConditionGrade[]
  attributes: CatalogueAttribute[]
}

export interface NavVertical {
  id: string
  name: string
}

export interface FacetOption {
  value: string
  count: number
}

export interface Facet {
  key: string
  label: string
  type: AttributeType
  unit: string | null
  options: FacetOption[]
}

export interface BrowseResult {
  listings: Listing[]
  total: number
  page: number
  pageSize: number
  sort: ListingSort
  facets: Facet[]
}

export interface BrowsePage {
  listings: GradedListing[]
  total: number
  page: number
  pageSize: number
  sort: ListingSort
}

export interface FilterGroup {
  key: string
  label: string
  unit: string | null
  options: FacetOption[]
}

export interface CategoryPage {
  vertical: Vertical
  category: Category | null
  trail: Category[]
  subcategories: Category[]
  grades: ConditionGrade[]
  filterGroups: FilterGroup[]
  page: BrowsePage
}

export interface SearchPage {
  verticals: NavVertical[]
  page: BrowsePage
}

export interface HomePage {
  verticals: Vertical[]
  listings: GradedListing[]
}

export interface ReviewSummary {
  count: number
  average: number | null
}

export interface Shop {
  id: string
  displayName: string
  region: Region
  traderStatus: TraderStatus
  createdAt: string
  reviews: ReviewSummary
}

export interface ShopReview {
  id: string
  rating: number
  body: string
  buyerName: string
  createdAt: string
}

export interface ShopPage {
  shop: Shop
  reviews: ShopReview[]
  page: BrowsePage
}

export interface ListingDetail {
  key: string
  label: string
  value: string
}

export interface ProductStructuredData {
  '@context': string
  '@type': string
  name: string
  description: string
  url: string
  image: string[]
  category: string | null
  brand: { '@type': string; name: string } | null
  offers: {
    '@type': string
    url: string
    price: string
    priceCurrency: string
    availability: string
    itemCondition: string
    seller: { '@type': string; name: string } | null
  }
}

export interface ListingPage {
  listing: GradedListing
  shareImageUrl: string | null
  vertical: Vertical | null
  trail: Category[]
  conditionDescription: string | null
  details: ListingDetail[]
  shop: Shop | null
  isOwnListing: boolean
  structuredData: ProductStructuredData
}

export interface AttributeProblem {
  key: string
  issue: AttributeIssue
}

export interface CartItem {
  listing: ListingSummary
  imageUrl: string | null
  imageWidth: number | null
  imageHeight: number | null
  reserved: boolean
  purchasable: boolean
}

export interface CartGroup {
  sellerId: string
  sellerName: string
  items: CartItem[]
  itemsMinorUnits: number
  shippingMinorUnits: number
}

export interface Cart {
  groups: CartGroup[]
  itemCount: number
  purchasableCount: number
  totalMinorUnits: number
}

export interface CartSnapshot {
  itemCount: number
  listingIds: string[]
}

export interface CartMerge {
  cart: Cart
  addedListingIds: string[]
  droppedListingIds: string[]
}

export interface SellerDebt {
  currency: Currency
  owedMinorUnits: number
}

export interface Seller {
  id: string
  displayName: string
  traderStatus: TraderStatus
  hasStartedPayoutSetup: boolean
  payoutsActive: boolean
  debts: SellerDebt[]
}

export interface ShippingProfile {
  id: string
  name: string
  priceMinorUnits: number
}

export interface PostalAddress {
  name: string
  line1: string
  line2: string | null
  city: string
  state: string | null
  postalCode: string
  country: string
}

export interface Order {
  id: string
  status: OrderStatus
  currency: Currency
  totalMinorUnits: number
  deliveryAddress: PostalAddress | null
  createdAt: string
}

export interface SubOrder {
  id: string
  orderId: string
  status: SubOrderStatus
  itemsMinorUnits: number
  shippingMinorUnits: number
  commissionMinorUnits: number
  sellerTransferMinorUnits: number
  trackingNumber: string | null
  shippedAt: string | null
  deliveredAt: string | null
  deliverySource: DeliverySource | null
  problemReportedAt: string | null
  problemDescription: string | null
  createdAt: string
}

export interface OrderLine {
  id: string
  subOrderId: string
  listingId: string
  title: string
  quantity: number
  unitPriceMinorUnits: number
}

export interface OrderDetails {
  order: Order
  subOrders: SubOrder[]
  lines: OrderLine[]
}

export interface OrderPage extends OrderDetails {
  reviewedSubOrderIds: string[]
}

export interface Sale {
  subOrder: SubOrder
  lines: OrderLine[]
  shipTo: PostalAddress | null
}

export interface SellerListing extends Listing {
  removalReason: string | null
}

export type GradedSellerListing = SellerListing & GradedListing

export interface SellerDashboard {
  seller: Seller | null
  listings: GradedSellerListing[]
  catalogue: Catalogue
  shippingProfiles: ShippingProfile[]
}

export interface SellerSales {
  isSeller: boolean
  debts: SellerDebt[]
  sales: Sale[]
}

export type Authed<Value> =
  | { signedIn: true; value: Value }
  | { signedIn: false }

export interface Account {
  admin: boolean
  unreadConversations: number
}

export interface ConversationSummary {
  id: string
  listingId: string
  listingTitle: string
  otherPartyName: string
  lastMessage: string | null
  lastMessageAt: string
  side: ConversationSide
  unread: boolean
}

export interface ConversationMessage {
  id: string
  sentBy: ConversationSide
  body: string
  createdAt: string
  held: boolean
  paymentWarning: boolean
}

export interface Conversation {
  id: string
  listingId: string
  sellerId: string
  side: ConversationSide
  messages: ConversationMessage[]
}

export interface ConversationPage extends Conversation {
  listingTitle: string | null
  otherPartyName: string | null
}

export interface ListingReport {
  id: string
  listingId: string
  listingTitle: string
  listingStatus: ListingStatus
  sellerName: string
  source: ReportSource
  reason: ReportReason
  details: string
  createdAt: string
}

export interface FlaggedMessage {
  messageId: string
  body: string
  senderName: string
  listingId: string
  listingTitle: string
  concerns: MessageConcern[]
  held: boolean
  sentAt: string
}

export interface AccountSuspension {
  id: string
  statementOfReasons: string
  suspendedByName: string
  suspendedAt: string
  liftedByName: string | null
  liftNote: string | null
  liftedAt: string | null
}

export interface AccountToReview {
  userId: string
  name: string
  email: string
  staff: boolean
  heldMessages: number
  removedListings: number
  suspension: AccountSuspension | null
  pastSuspensions: AccountSuspension[]
}

export interface SuspensionResult {
  hiddenListings: number
  refundedOrders: number
  refundsPending: number
}

export interface SuspensionLiftResult {
  restoredListings: number
}

export interface HeldPayout {
  subOrderId: string
  sellerName: string
  buyerName: string
  amountMinorUnits: number
  currency: Currency
  reason: HeldPayoutReason
  problemDescription: string | null
  problemReportedAt: string | null
  deliveredAt: string | null
}

export interface SellerInDebt extends SellerDebt {
  sellerId: string
  sellerName: string
  lastChangedAt: string | null
}

export interface TaxJurisdiction {
  country: string
  state: string | null
  orderCount: number
  salesMinorUnits: number
  share: number
  nearingThreshold: boolean
}

export interface LedgerDrift {
  sourceId: string
  reason: DriftReason
  providerMinorUnits: number
  ledgerMinorUnits: number
}

export interface ReconciliationRun {
  id: string
  windowStart: string
  windowEnd: string
  transactionCount: number
  driftCount: number
  drift: LedgerDrift[]
  feesMinorUnits: number
  unattributedFeesMinorUnits: number
  createdAt: string
}

export interface FunnelStepCount {
  stage: FunnelStage
  count: number
}

export interface Funnel {
  days: number
  buyer: FunnelStepCount[]
  seller: FunnelStepCount[]
}

export interface AdminConsole {
  reports: ListingReport[]
  heldPayouts: HeldPayout[]
  flaggedMessages: FlaggedMessage[]
  accountsToReview: AccountToReview[]
  taxJurisdictions: TaxJurisdiction[]
  sellerDebts: SellerInDebt[]
  reconciliationRuns: ReconciliationRun[]
  funnel: Funnel
}

export interface Visitor {
  country: string | null
  servedByRegion: boolean
  shipToCountries: string[]
}
