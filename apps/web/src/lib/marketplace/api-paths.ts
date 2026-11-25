const API_ROOT = '/api'

function path(...segments: string[]): string {
  return [API_ROOT, ...segments.map(encodeURIComponent)].join('/')
}

export const API_PATH = {
  listings: path('listings'),
  listing: (id: string) => path('listings', id),
  publishListing: (id: string) => path('listings', id, 'publish'),
  sellers: path('sellers'),
  seller: path('sellers', 'me'),
  sellerListings: path('sellers', 'me', 'listings'),
  sellerSales: path('sellers', 'me', 'sub-orders'),
  onboarding: path('sellers', 'onboarding'),
  onboardingRefresh: path('sellers', 'onboarding', 'refresh'),
  checkout: path('checkout'),
  orders: path('orders'),
  order: (id: string) => path('orders', id),
  shipSubOrder: (id: string) => path('sub-orders', id, 'ship'),
  confirmDelivery: (id: string) => path('sub-orders', id, 'confirm-delivery'),
} as const
