import { CONTAINER_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import { SELLER_TERMS } from './seller-terms'

const FACTS = [
  { figure: SELLER_TERMS.feePercent, label: 'Fee when an item sells' },
  { figure: SELLER_TERMS.feeMinimum, label: 'Minimum fee per order' },
  { figure: SELLER_TERMS.noCharge, label: 'Fee to list an item' },
  { figure: SELLER_TERMS.noCharge, label: 'Fee added for the buyer' },
] as const

export function FeeFacts() {
  return (
    <div className="border-t">
      <dl
        aria-label="The fee in numbers"
        className={cn(
          CONTAINER_CLASS,
          'grid grid-cols-2 gap-x-6 gap-y-5 py-6 lg:grid-cols-4',
        )}
      >
        {FACTS.map((fact) => (
          <div key={fact.label} className="flex flex-col-reverse gap-1">
            <dt className="type-ui text-muted-foreground">{fact.label}</dt>
            <dd className="type-title-lg tabular-nums">{fact.figure}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
