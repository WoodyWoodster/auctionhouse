import type { SellerInDebt } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { AdminSection } from './AdminSection'
import {
  AdminTable,
  CELL_CLASS,
  NUMBER_CELL_CLASS,
  SECONDARY_TEXT_CLASS,
} from './AdminTable'
import { AdminTime } from './AdminTime'
import { ADMIN_SECTION } from './admin-sections'

const COLUMNS = [
  { label: 'Seller' },
  { label: 'Owes', isNumber: true },
  { label: 'Last changed' },
] as const

const SUMMARY =
  'Payouts that could not be taken back after a refund or a card dispute. Each amount is kept from that seller’s next payouts until it is repaid.'
const EMPTY_SUMMARY = 'No seller owes money.'

interface SellerDebtsProps {
  debts: readonly SellerInDebt[]
  count: number
}

export function SellerDebts({ debts, count }: SellerDebtsProps) {
  return (
    <AdminSection
      id={ADMIN_SECTION.sellerDebts}
      count={count}
      summary={debts.length === 0 ? EMPTY_SUMMARY : SUMMARY}
    >
      {debts.length === 0 ? null : (
        <AdminTable caption="Seller debts" columns={COLUMNS}>
          {debts.map((debt) => (
            <tr key={`${debt.sellerId}-${debt.currency}`}>
              <th scope="row" className={cn(CELL_CLASS, 'text-left font-normal')}>
                <span className="font-medium">{debt.sellerName}</span>
                <span className="mt-1 block font-mono text-xs break-all text-muted-foreground">
                  <span className="sr-only">Seller </span>
                  {debt.sellerId}
                </span>
              </th>
              <td className={cn(NUMBER_CELL_CLASS, 'font-semibold whitespace-nowrap')}>
                {formatMoney(debt.owedMinorUnits, debt.currency)}
              </td>
              <td className={cn(CELL_CLASS, 'w-px')}>
                {debt.lastChangedAt === null ? (
                  <span className={SECONDARY_TEXT_CLASS}>Not recorded</span>
                ) : (
                  <AdminTime value={debt.lastChangedAt} />
                )}
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
