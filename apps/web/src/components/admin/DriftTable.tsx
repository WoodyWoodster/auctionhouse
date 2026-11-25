import { LEDGER_CURRENCY } from '#/lib/marketplace/admin'
import { DRIFT_REASON_LABEL } from '@auctionhouse/api-client'
import type { LedgerDrift } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { AdminTable, CELL_CLASS, NUMBER_CELL_CLASS } from './AdminTable'

const COLUMNS = [
  { label: 'Stripe object' },
  { label: 'Problem' },
  { label: 'Stripe', isNumber: true },
  { label: 'Ledger', isNumber: true },
  { label: 'Difference', isNumber: true },
] as const

interface DriftTableProps {
  caption: string
  drift: readonly LedgerDrift[]
}

export function DriftTable({ caption, drift }: DriftTableProps) {
  return (
    <AdminTable caption={caption} columns={COLUMNS}>
      {drift.map((row) => (
        <tr key={row.sourceId}>
          <th
            scope="row"
            className={cn(CELL_CLASS, 'text-left font-mono text-xs break-all')}
          >
            {row.sourceId}
          </th>
          <td className={CELL_CLASS}>{DRIFT_REASON_LABEL[row.reason]}</td>
          <td className={NUMBER_CELL_CLASS}>
            {formatMoney(row.providerMinorUnits, LEDGER_CURRENCY)}
          </td>
          <td className={NUMBER_CELL_CLASS}>
            {formatMoney(row.ledgerMinorUnits, LEDGER_CURRENCY)}
          </td>
          <td className={NUMBER_CELL_CLASS}>
            {formatMoney(
              row.providerMinorUnits - row.ledgerMinorUnits,
              LEDGER_CURRENCY,
            )}
          </td>
        </tr>
      ))}
    </AdminTable>
  )
}
