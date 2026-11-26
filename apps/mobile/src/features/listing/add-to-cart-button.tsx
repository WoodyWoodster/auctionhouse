import { Button, BUTTON_SIZE } from '@/components/ui/button'
import type { CartAction } from './use-cart-action'

interface AddToCartButtonProps {
  cartAction: CartAction
  inCartLabel: string
}

export function AddToCartButton({ cartAction, inCartLabel }: AddToCartButtonProps) {
  return cartAction.isInCart ? (
    <Button
      label={inCartLabel}
      icon="cart"
      size={BUTTON_SIZE.lg}
      onPress={cartAction.viewCart}
    />
  ) : (
    <Button
      label="Add to cart"
      busyLabel="Adding"
      size={BUTTON_SIZE.lg}
      busy={cartAction.isAdding}
      onPress={cartAction.add}
    />
  )
}
