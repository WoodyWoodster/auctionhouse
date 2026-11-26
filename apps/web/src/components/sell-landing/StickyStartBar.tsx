import { cn } from '#/lib/utils'
import { LANDING_ANCHOR } from './landing-anchors'
import { SELLER_TERMS } from './seller-terms'
import { StartSellingAction } from './StartSellingAction'
import { useOutOfView } from './use-out-of-view'

const PAGE_ACTIONS = [LANDING_ANCHOR.heroAction, LANDING_ANCHOR.finalAction]

export function StickyStartBar() {
  const isNeeded = useOutOfView(PAGE_ACTIONS)

  return (
    <div
      className={cn(
        'sticky bottom-0 z-30 items-center justify-between gap-4 bg-background px-4 py-3 shadow-sticky-bottom sm:hidden',
        isNeeded ? 'flex' : 'hidden',
      )}
    >
      <p className="type-ui text-muted-foreground">
        One {SELLER_TERMS.feePercent} fee. No listing fee.
      </p>
      <StartSellingAction signedIn={false} />
    </div>
  )
}
