import { ListingStatus } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  ON_SALE_REPORT_ACTIONS,
  REMOVED_REPORT_ACTIONS,
  REPORT_ACTION,
  REPORT_ACTION_DETAILS,
  type ReportAction,
} from '#/lib/marketplace/admin-actions'
import {
  LISTING_STATUS_LABEL,
  REPORT_REASON_LABEL,
  REPORT_SOURCE_LABEL,
} from '@auctionhouse/api-client'
import type { ListingReport } from '@auctionhouse/api-client'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { ROUTES } from '#/lib/site'
import { cn } from '#/lib/utils'
import {
  CELL_CLASS,
  ExpansionRow,
  QUOTE_CLASS,
  SECONDARY_TEXT_CLASS,
} from './AdminTable'
import { AdminTime } from './AdminTime'
import { ResolveReportForm } from './ResolveReportForm'

export const REPORT_COLUMNS = [
  { label: 'Listing' },
  { label: 'Report' },
  { label: 'Received' },
  { label: 'Action' },
] as const

interface ReportRowProps {
  report: ListingReport
  onResolved: (notice: string) => void
}

export function ReportRow({ report, onResolved }: ReportRowProps) {
  const [action, setAction] = useState<ReportAction | null>(null)
  const actions = useFocusRequest<HTMLDivElement>()
  const available =
    report.listingStatus === ListingStatus.Removed
      ? REMOVED_REPORT_ACTIONS
      : ON_SALE_REPORT_ACTIONS

  function cancel() {
    setAction(null)
    actions.requestFocus()
  }

  return (
    <>
      <tr>
        <th scope="row" className={cn(CELL_CLASS, 'w-1/4 text-left font-normal')}>
          {report.listingStatus === ListingStatus.Active ? (
            <Link
              to={ROUTES.listing}
              params={{ id: report.listingId }}
              className={TEXT_LINK_CLASS}
            >
              {report.listingTitle}
            </Link>
          ) : (
            <span className="font-medium">{report.listingTitle}</span>
          )}
          <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block')}>
            {report.sellerName} · {LISTING_STATUS_LABEL[report.listingStatus]}
          </span>
        </th>
        <td className={CELL_CLASS}>
          <span className="font-medium">
            {REPORT_REASON_LABEL[report.reason]}
          </span>
          <span className={cn(SECONDARY_TEXT_CLASS, 'mt-1 block')}>
            {REPORT_SOURCE_LABEL[report.source]}
          </span>
          {report.details === '' ? (
            <p className={cn(SECONDARY_TEXT_CLASS, 'mt-2')}>
              No details given.
            </p>
          ) : (
            <blockquote className={cn(QUOTE_CLASS, 'mt-2')}>
              {report.details}
            </blockquote>
          )}
        </td>
        <td className={cn(CELL_CLASS, 'w-px')}>
          <AdminTime value={report.createdAt} />
        </td>
        <td className={cn(CELL_CLASS, 'w-px')}>
          {action === null ? (
            <div
              ref={actions.targetRef}
              tabIndex={-1}
              role="group"
              aria-label={`Actions for the report on ${report.listingTitle}`}
              className="flex gap-2 rounded-sm"
            >
              {available.map((candidate) => (
                <Button
                  key={candidate}
                  variant={
                    candidate === REPORT_ACTION.takeDown
                      ? 'danger-outline'
                      : 'outline'
                  }
                  size="sm"
                  onClick={() => setAction(candidate)}
                  aria-expanded={false}
                >
                  {REPORT_ACTION_DETAILS[candidate].trigger}
                </Button>
              ))}
            </div>
          ) : (
            <span className="font-medium whitespace-nowrap">
              {REPORT_ACTION_DETAILS[action].trigger}
            </span>
          )}
        </td>
      </tr>
      {action === null ? null : (
        <ExpansionRow columnCount={REPORT_COLUMNS.length}>
          <ResolveReportForm
            reportId={report.id}
            action={action}
            onCancel={cancel}
            onResolved={onResolved}
          />
        </ExpansionRow>
      )}
    </>
  )
}
