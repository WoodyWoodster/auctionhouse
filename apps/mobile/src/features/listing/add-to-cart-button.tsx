import {
  Button,
  BUTTON_SIZE,
  BUTTON_VARIANT,
  type ButtonVariant,
} from '@/components/ui/button'
import type { CartAction } from './use-cart-action'

interface AddToCartButtonProps {
  cartAction: CartAction
  variant?: ButtonVariant
}

export function AddToCartButton({
  cartAction,
  variant = BUTTON_VARIANT.brand,
}: AddToCartButtonProps) {
  return cartAction.isInCart ? (
    <Button
      label="View cart"
      size={BUTTON_SIZE.lg}
      variant={variant}
      onPress={cartAction.viewCart}
    />
  ) : (
    <Button
      label="Add to cart"
      busyLabel="Adding"
      size={BUTTON_SIZE.lg}
      variant={variant}
      busy={cartAction.isAdding}
      onPress={cartAction.add}
    />
  )
}
