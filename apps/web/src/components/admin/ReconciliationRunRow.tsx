import { formatDateTime } from '@auctionhouse/api-client'
import { STATUS_TONE, StatusBadge } from '#/components/marketplace/StatusBadge'
import { LEDGER_CURRENCY } from '#/lib/marketplace/admin'
import type { ReconciliationRun } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import {
  CELL_CLASS,
  ExpansionRow,
  NUMBER_CELL_CLASS,
} from './AdminTable'
import { DriftTable } from './DriftTable'

export const RECONCILIATION_COLUMNS = [
  { label: 'Window' },
  { label: 'Stripe transactions', isNumber: true },
  { label: 'Stripe fees', isNumber: true },
  { label: 'Fees not tied to a payment', isNumber: true },
  { label: 'Ledger' },
] as const

const MATCHES_LABEL = 'Matches Stripe'

export function ReconciliationRunRow({ run }: { run: ReconciliationRun }) {
  const hasDrift = run.driftCount > 0
  const window = `${formatDateTime(run.windowStart)} to ${formatDateTime(run.windowEnd)}`

  return (
    <>
      <tr>
        <th
          scope="row"
          className={cn(CELL_CLASS, 'text-left font-normal tabular-nums')}
        >
          <time dateTime={run.windowStart}>
            {formatDateTime(run.windowStart)}
          </time>{' '}
          to <time dateTime={run.windowEnd}>{formatDateTime(run.windowEnd)}</time>
        </th>
        <td className={NUMBER_CELL_CLASS}>{run.transactionCount}</td>
        <td className={NUMBER_CELL_CLASS}>
          {formatMoney(run.feesMinorUnits, LEDGER_CURRENCY)}
        </td>
        <td className={NUMBER_CELL_CLASS}>
          {formatMoney(run.unattributedFeesMinorUnits, LEDGER_CURRENCY)}
        </td>
        <td className={CELL_CLASS}>
          <StatusBadge
            label={
              hasDrift ? `${run.driftCount} not matching` : MATCHES_LABEL
            }
            tone={hasDrift ? STATUS_TONE.warning : STATUS_TONE.neutral}
          />
        </td>
      </tr>
      {run.drift.length === 0 ? null : (
        <ExpansionRow columnCount={RECONCILIATION_COLUMNS.length}>
          <DriftTable caption={`Drift for ${window}`} drift={run.drift} />
        </ExpansionRow>
      )}
    </>
  )
}
