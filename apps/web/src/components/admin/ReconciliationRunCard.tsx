import { formatDateTime } from '@auctionhouse/api-client'
import { LEDGER_CURRENCY } from '#/lib/marketplace/admin'
import type { ReconciliationRun } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { DriftTable } from './DriftTable'

export function ReconciliationRunCard({ run }: { run: ReconciliationRun }) {
  const hasDrift = run.driftCount > 0
  const window = `${formatDateTime(run.windowStart)} to ${formatDateTime(run.windowEnd)}`

  return (
    <li className="flex flex-col gap-2 border-b p-3 text-sm last:border-b-0">
      <p className="font-bold tabular-nums">
        <time dateTime={run.windowStart}>
          {formatDateTime(run.windowStart)}
        </time>{' '}
        to{' '}
        <time dateTime={run.windowEnd}>{formatDateTime(run.windowEnd)}</time>
      </p>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground tabular-nums">
        <div className="flex gap-1.5">
          <dt>Stripe transactions</dt>
          <dd className="text-foreground">{run.transactionCount}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Drift</dt>
          <dd
            className={cn(
              'text-foreground',
              hasDrift && 'rounded-sm bg-tag px-1.5 font-bold text-tag-foreground',
            )}
          >
            {hasDrift
              ? `${run.driftCount} not matching the ledger`
              : 'None, ledger matches Stripe'}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Stripe fees</dt>
          <dd className="text-foreground">
            {formatMoney(run.feesMinorUnits, LEDGER_CURRENCY)}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Fees not tied to a payment</dt>
          <dd className="text-foreground">
            {formatMoney(run.unattributedFeesMinorUnits, LEDGER_CURRENCY)}
          </dd>
        </div>
      </dl>
      {run.drift.length === 0 ? null : (
        <DriftTable caption={`Drift for ${window}`} drift={run.drift} />
      )}
    </li>
  )
}
