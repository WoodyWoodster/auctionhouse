import { mergeGuestCart } from './cart'

const NOT_KEPT_STORAGE_KEY = 'krimsy.cart.not-kept'

function rememberNotKept(count: number): void {
  try {
    window.sessionStorage.setItem(NOT_KEPT_STORAGE_KEY, String(count))
  } catch {
    return
  }
}

export function takeNotKeptCount(): number {
  try {
    const stored = window.sessionStorage.getItem(NOT_KEPT_STORAGE_KEY)
    window.sessionStorage.removeItem(NOT_KEPT_STORAGE_KEY)
    const count = Number(stored)
    return Number.isInteger(count) && count > 0 ? count : 0
  } catch {
    return 0
  }
}

export async function claimGuestCart(): Promise<void> {
  const merged = await mergeGuestCart()
  if (merged.ok && merged.value.droppedListingIds.length > 0) {
    rememberNotKept(merged.value.droppedListingIds.length)
  }
}

export function describeNotKept(count: number): string {
  return count === 1
    ? '1 item you added before signing in could not be kept. It was your own listing, already sold, or more than your cart holds.'
    : `${count} items you added before signing in could not be kept. They were your own listings, already sold, or more than your cart holds.`
}
