const API_ROOT = '/api'

function withQuery(base: string, query: URLSearchParams): string {
  return `${base}?${query}`
}

function path(...segments: string[]): string {
  return [API_ROOT, ...segments.map(encodeURIComponent)].join('/')
}

export const API_PATH = {
  catalogue: path('catalogue'),
  shop: (id: string) => path('shops', id),
  listings: path('listings'),
  browse: (query: URLSearchParams) => withQuery(path('listings'), query),
  listing: (id: string) => path('listings', id),
  publishListing: (id: string) => path('listings', id, 'publish'),
  withdrawListing: (id: string) => path('listings', id, 'withdraw'),
  appealListing: (id: string) => path('listings', id, 'appeal'),
  listingImages: (id: string) => path('listings', id, 'images'),
  listingImage: (id: string, file: string) =>
    path('listings', id, 'images', file),
  images: path('images'),
  sellers: path('sellers'),
  seller: path('sellers', 'me'),
  sellerListings: path('sellers', 'me', 'listings'),
  shippingProfiles: path('sellers', 'me', 'shipping-profiles'),
  shippingProfile: (id: string) =>
    path('sellers', 'me', 'shipping-profiles', id),
  sellerSales: path('sellers', 'me', 'sub-orders'),
  onboarding: path('sellers', 'onboarding'),
  onboardingRefresh: path('sellers', 'onboarding', 'refresh'),
  checkout: path('checkout'),
  cart: path('cart'),
  cartItems: path('cart', 'items'),
  cartItem: (listingId: string) => path('cart', 'items', listingId),
  cartCheckout: path('cart', 'checkout'),
  cartMerge: path('cart', 'merge'),
  cartLive: path('cart', 'live'),
  orders: path('orders'),
  order: (id: string) => path('orders', id),
  shipSubOrder: (id: string) => path('sub-orders', id, 'ship'),
  confirmDelivery: (id: string) => path('sub-orders', id, 'confirm-delivery'),
  reportProblem: (id: string) => path('sub-orders', id, 'report-problem'),
  account: path('me'),
  conversations: path('conversations'),
  conversation: (id: string) => path('conversations', id),
  conversationMessages: (id: string) => path('conversations', id, 'messages'),
  reviewSubOrder: (id: string) => path('sub-orders', id, 'review'),
  reviewsMine: (query: URLSearchParams) =>
    withQuery(path('reviews', 'mine'), query),
  shopReviews: (id: string) => path('shops', id, 'reviews'),
  listingReports: (id: string) => path('listings', id, 'reports'),
  adminReports: (query: URLSearchParams) =>
    withQuery(path('admin', 'reports'), query),
  dismissReport: (id: string) => path('admin', 'reports', id, 'dismiss'),
  takeDownReport: (id: string) => path('admin', 'reports', id, 'takedown'),
  heldSubOrders: path('admin', 'held-sub-orders'),
  flaggedMessages: path('admin', 'flagged-messages'),
  accountsToReview: path('admin', 'accounts-to-review'),
  findAccount: path('admin', 'accounts', 'find'),
  suspendAccount: (userId: string) =>
    path('admin', 'accounts', userId, 'suspend'),
  liftSuspension: (userId: string) =>
    path('admin', 'accounts', userId, 'lift-suspension'),
  releaseMessage: (id: string) => path('admin', 'messages', id, 'release'),
  restoreReport: (id: string) => path('admin', 'reports', id, 'restore'),
  refundSubOrder: (id: string) => path('admin', 'sub-orders', id, 'refund'),
  releaseSubOrder: (id: string) => path('admin', 'sub-orders', id, 'release'),
  taxExposure: path('admin', 'tax-exposure'),
  sellerDebts: path('admin', 'seller-debts'),
  reconciliation: path('admin', 'reconciliation'),
  funnel: path('admin', 'funnel'),
  regions: path('regions'),
} as const
