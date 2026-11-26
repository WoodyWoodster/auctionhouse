import { TAX_EXPOSURE_WINDOW_DAYS } from '@auctionhouse/domain'
import { STATUS_TONE, StatusBadge } from '#/components/marketplace/StatusBadge'
import {
  LEDGER_CURRENCY,
  TAX_ALERT_SHARE_LABEL,
  formatShare,
  taxStatusLabel,
} from '#/lib/marketplace/admin'
import type { TaxJurisdiction } from '@auctionhouse/api-client'
import { formatMoney } from '@auctionhouse/api-client'
import { cn } from '#/lib/utils'
import { AdminSection } from './AdminSection'
import { AdminTable, CELL_CLASS, NUMBER_CELL_CLASS } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'

const COLUMNS = [
  { label: 'Country' },
  { label: 'State' },
  { label: 'Orders', isNumber: true },
  { label: 'Sales', isNumber: true },
  { label: 'Share of threshold', isNumber: true },
  { label: 'Status' },
] as const

const WHOLE_COUNTRY = 'All'
const COUNT_NOTE = 'near a threshold'

interface TaxExposureTableProps {
  jurisdictions: readonly TaxJurisdiction[]
  count: number
}

export function TaxExposureTable({
  jurisdictions,
  count,
}: TaxExposureTableProps) {
  return (
    <AdminSection
      id={ADMIN_SECTION.tax}
      count={count}
      countNote={COUNT_NOTE}
      summary={`Sales over the last ${TAX_EXPOSURE_WINDOW_DAYS} days in places with a registration threshold. A place counts as near once it reaches ${TAX_ALERT_SHARE_LABEL} of its threshold.`}
    >
      {jurisdictions.length === 0 ? null : (
        <AdminTable
          caption="Tax exposure by jurisdiction"
          columns={COLUMNS}
          className="min-w-2xl"
        >
          {jurisdictions.map((row) => (
            <tr key={`${row.country}-${row.state ?? WHOLE_COUNTRY}`}>
              <th scope="row" className={cn(CELL_CLASS, 'text-left font-medium')}>
                {row.country}
              </th>
              <td className={CELL_CLASS}>{row.state ?? WHOLE_COUNTRY}</td>
              <td className={NUMBER_CELL_CLASS}>{row.orderCount}</td>
              <td className={NUMBER_CELL_CLASS}>
                {formatMoney(row.salesMinorUnits, LEDGER_CURRENCY)}
              </td>
              <td className={NUMBER_CELL_CLASS}>{formatShare(row.share)}</td>
              <td className={CELL_CLASS}>
                <StatusBadge
                  label={taxStatusLabel(row)}
                  tone={
                    row.nearingThreshold
                      ? STATUS_TONE.warning
                      : STATUS_TONE.neutral
                  }
                />
              </td>
            </tr>
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
