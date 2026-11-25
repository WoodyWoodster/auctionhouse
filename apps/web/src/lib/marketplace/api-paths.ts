const API_ROOT = '/api'

function path(...segments: string[]): string {
  return [API_ROOT, ...segments.map(encodeURIComponent)].join('/')
}

export const API_PATH = {
  catalogue: path('catalogue'),
  shop: (id: string) => path('shops', id),
  listings: path('listings'),
  browse: (query: URLSearchParams) => `${path('listings')}?${query}`,
  listing: (id: string) => path('listings', id),
  publishListing: (id: string) => path('listings', id, 'publish'),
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
  cartLive: path('cart', 'live'),
  orders: path('orders'),
  order: (id: string) => path('orders', id),
  shipSubOrder: (id: string) => path('sub-orders', id, 'ship'),
  confirmDelivery: (id: string) => path('sub-orders', id, 'confirm-delivery'),
  reportProblem: (id: string) => path('sub-orders', id, 'report-problem'),
} as const
