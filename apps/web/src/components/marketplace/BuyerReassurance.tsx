import { PROBLEM_WINDOW_DAYS } from '@auctionhouse/domain'
import { LifeBuoyIcon, LockKeyholeIcon, PackageCheckIcon } from 'lucide-react'
import { cn } from '#/lib/utils'

const POINTS = [
  {
    icon: LockKeyholeIcon,
    title: 'Pay once on Stripe',
    detail: 'One secure payment, however many sellers you buy from.',
  },
  {
    icon: PackageCheckIcon,
    title: 'Sellers are paid after delivery',
    detail: `The seller is paid once you confirm delivery, or ${PROBLEM_WINDOW_DAYS} days after it arrives.`,
  },
  {
    icon: LifeBuoyIcon,
    title: 'You can report a problem',
    detail: 'If something is wrong, report it from your order page and the seller’s payment is paused.',
  },
] as const

export function BuyerReassurance({ className }: { className?: string }) {
  return (
    <ul className={cn('flex flex-col gap-3', className)}>
      {POINTS.map((point) => (
        <li key={point.title} className="flex items-start gap-3">
          <point.icon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <p className="text-sm leading-snug">
            <span className="block font-semibold">{point.title}</span>
            <span className="text-muted-foreground">{point.detail}</span>
          </p>
        </li>
      ))}
    </ul>
  )
}
