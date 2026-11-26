import { Button } from '#/components/ui/button'

const LABEL = { idle: 'Add to cart', adding: 'Adding…' } as const

interface AddToCartActionProps {
  isAdding: boolean
  onAdd: () => void
  className?: string
}

export function AddToCartAction({
  isAdding,
  onAdd,
  className,
}: AddToCartActionProps) {
  return (
    <Button
      variant="brand"
      size="lg"
      onClick={onAdd}
      disabled={isAdding}
      aria-busy={isAdding}
      className={className}
    >
      {isAdding ? LABEL.adding : LABEL.idle}
    </Button>
  )
}
