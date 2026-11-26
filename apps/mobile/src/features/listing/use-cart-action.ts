import { useRouter } from 'expo-router'
import { useRequireSignIn } from '@/features/auth/use-require-sign-in'
import { isInCart, useAddToCart, useCart } from '@/features/cart/queries'

export interface CartAction {
  isInCart: boolean
  isAdding: boolean
  error: string | null
  add: () => void
  viewCart: () => void
}

export function useCartAction(listingId: string): CartAction {
  const router = useRouter()
  const requireSignIn = useRequireSignIn()
  const cart = useCart()
  const add = useAddToCart()
  return {
    isInCart: isInCart(cart.data, listingId),
    isAdding: add.isRunning,
    error: add.error,
    add: () => requireSignIn(() => add.run(listingId)),
    viewCart: () => router.navigate('/cart'),
  }
}
