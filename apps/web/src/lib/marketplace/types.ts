import type {
  Currency,
  ListingCondition,
  ListingStatus,
  OrderStatus,
  SubOrderStatus,
  TraderStatus,
} from '@auctionhouse/domain'

export interface ListingImage {
  url: string
  position: number
}

export interface ListingSummary {
  id: string
  title: string
  description: string
  condition: ListingCondition
  status: ListingStatus
  currency: Currency
  priceMinorUnits: number
  shippingMinorUnits: number
  quantity: number
}

export interface Listing extends ListingSummary {
  images: ListingImage[]
}

export interface ListingPage {
  listing: Listing
  shareImageUrl: string | null
}

export interface CartItem {
  listing: ListingSummary
  imageUrl: string | null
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

export interface Seller {
  id: string
  displayName: string
  traderStatus: TraderStatus
  hasStartedPayoutSetup: boolean
  payoutsActive: boolean
}

export interface Order {
  id: string
  status: OrderStatus
  currency: Currency
  totalMinorUnits: number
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

export interface Sale {
  subOrder: SubOrder
  lines: OrderLine[]
}

export interface SellerDashboard {
  seller: Seller | null
  listings: Listing[]
}

export interface SellerSales {
  isSeller: boolean
  sales: Sale[]
}

export type Authed<Value> =
  | { signedIn: true; value: Value }
  | { signedIn: false }
