import { TAX_EXPOSURE_WINDOW_DAYS } from '@auctionhouse/domain'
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

const COLUMNS = [
  { label: 'Country' },
  { label: 'State' },
  { label: 'Orders', isNumber: true },
  { label: 'Sales', isNumber: true },
  { label: 'Share of threshold', isNumber: true },
  { label: 'Status' },
] as const

const WHOLE_COUNTRY = 'All'

export function TaxExposureTable({
  jurisdictions,
}: {
  jurisdictions: readonly TaxJurisdiction[]
}) {
  const nearing = jurisdictions.filter((row) => row.nearingThreshold).length

  return (
    <AdminSection
      title="Tax exposure"
      summary={`Sales over the last ${TAX_EXPOSURE_WINDOW_DAYS} days in places with a registration threshold. ${nearing} at ${TAX_ALERT_SHARE_LABEL} of a threshold or more.`}
    >
      {jurisdictions.length === 0 ? null : (
        <AdminTable caption="Tax exposure by jurisdiction" columns={COLUMNS}>
          {jurisdictions.map((row) => (
            <tr
              key={`${row.country}-${row.state ?? WHOLE_COUNTRY}`}
              className={cn(row.nearingThreshold && 'bg-tag/15 font-medium')}
            >
              <th scope="row" className={cn(CELL_CLASS, 'text-left')}>
                {row.country}
              </th>
              <td className={CELL_CLASS}>{row.state ?? WHOLE_COUNTRY}</td>
              <td className={NUMBER_CELL_CLASS}>{row.orderCount}</td>
              <td className={NUMBER_CELL_CLASS}>
                {formatMoney(row.salesMinorUnits, LEDGER_CURRENCY)}
              </td>
              <td className={NUMBER_CELL_CLASS}>{formatShare(row.share)}</td>
              <td className={CELL_CLASS}>{taxStatusLabel(row)}</td>
            </tr>
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
