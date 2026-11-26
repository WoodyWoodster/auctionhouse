import {
  LockKeyholeIcon,
  type LucideIcon,
  PackageCheckIcon,
  ReceiptTextIcon,
  ShoppingCartIcon,
} from 'lucide-react'
import { CONTAINER_CLASS } from '#/lib/layout'
import { SITE } from '#/lib/site'
import { cn } from '#/lib/utils'

const PROOF_POINTS: readonly { icon: LucideIcon; text: string }[] = [
  { icon: ShoppingCartIcon, text: 'Mix sellers, pay once' },
  { icon: PackageCheckIcon, text: 'Covered until it is in your hands' },
  { icon: ReceiptTextIcon, text: 'No fees added at checkout' },
  { icon: LockKeyholeIcon, text: 'Safe, encrypted checkout' },
]

export function ProofStrip() {
  return (
    <section aria-label={`Buying on ${SITE.name}`} className="border-b">
      <ul
        className={cn(
          CONTAINER_CLASS,
          'grid gap-x-6 gap-y-2 py-4 sm:grid-cols-2 lg:flex lg:justify-between lg:py-3',
        )}
      >
        {PROOF_POINTS.map(({ icon: Icon, text }) => (
          <li
            key={text}
            className="flex items-center gap-2.5 type-small font-medium sm:type-ui"
          >
            <Icon
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-5 shrink-0 text-muted-foreground"
            />
            {text}
          </li>
        ))}
      </ul>
    </section>
  )
}
