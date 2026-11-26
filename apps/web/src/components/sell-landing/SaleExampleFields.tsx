import { cn } from '#/lib/utils'
import { DollarField } from './DollarField'
import type { SaleExampleState } from './use-sale-example'

interface SaleExampleFieldsProps {
  example: SaleExampleState
  legend: string
  className?: string
}

export function SaleExampleFields({
  example,
  legend,
  className,
}: SaleExampleFieldsProps) {
  return (
    <fieldset className={cn('grid grid-cols-2 gap-4', className)}>
      <legend className="sr-only">{legend}</legend>
      <DollarField
        label="Item price"
        name="price"
        value={example.price}
        onChange={example.setPrice}
      />
      <DollarField
        label="Shipping price"
        name="shipping"
        value={example.shipping}
        onChange={example.setShipping}
      />
    </fieldset>
  )
}
