import { ListingStatus } from '@auctionhouse/domain'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { formatDateTime } from '@auctionhouse/api-client'
import { useFocusRequest } from '#/lib/forms/use-focus-request'
import {
  ON_SALE_REPORT_ACTIONS,
  REMOVED_REPORT_ACTIONS,
  REPORT_ACTION_DETAILS,
  type ReportAction,
} from '#/lib/marketplace/admin-actions'
import {
  LISTING_STATUS_LABEL,
  REPORT_REASON_LABEL,
  REPORT_SOURCE_LABEL,
} from '@auctionhouse/api-client'
import type { ListingReport } from '@auctionhouse/api-client'
import { ROUTES } from '#/lib/site'
import { ResolveReportForm } from './ResolveReportForm'

const LINK_CLASS =
  'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50'


interface ReportCardProps {
  report: ListingReport
  onResolved: (notice: string) => void
}

export function ReportCard({ report, onResolved }: ReportCardProps) {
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
    <li className="flex flex-col gap-2 border-b p-3 text-sm last:border-b-0">
      <p className="font-bold">
        {report.listingStatus === ListingStatus.Active ? (
          <Link
            to={ROUTES.listing}
            params={{ id: report.listingId }}
            className={LINK_CLASS}
          >
            {report.listingTitle}
          </Link>
        ) : (
          report.listingTitle
        )}
      </p>
      <dl className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
        <div className="flex gap-1.5">
          <dt>Reason</dt>
          <dd className="text-foreground">
            {REPORT_REASON_LABEL[report.reason]}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Seller</dt>
          <dd className="text-foreground">{report.sellerName}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Listing</dt>
          <dd className="text-foreground">
            {LISTING_STATUS_LABEL[report.listingStatus]}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Source</dt>
          <dd className="text-foreground">
            {REPORT_SOURCE_LABEL[report.source]}
          </dd>
        </div>
        <div className="flex gap-1.5">
          <dt>Received</dt>
          <dd className="text-foreground tabular-nums">
            <time dateTime={report.createdAt}>
              {formatDateTime(report.createdAt)}
            </time>
          </dd>
        </div>
      </dl>
      {report.details === '' ? (
        <p className="text-muted-foreground">No details given.</p>
      ) : (
        <blockquote className="max-w-prose border-l-2 pl-3 break-words whitespace-pre-wrap">
          {report.details}
        </blockquote>
      )}
      {action === null ? (
        <div
          ref={actions.targetRef}
          tabIndex={-1}
          role="group"
          aria-label={`Actions for the report on ${report.listingTitle}`}
          className="flex flex-wrap gap-2 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {available.map((candidate) => (
            <Button
              key={candidate}
              variant="outline"
              onClick={() => setAction(candidate)}
              aria-expanded={false}
            >
              {REPORT_ACTION_DETAILS[candidate].trigger}
            </Button>
          ))}
        </div>
      ) : (
        <ResolveReportForm
          reportId={report.id}
          action={action}
          onCancel={cancel}
          onResolved={onResolved}
        />
      )}
    </li>
  )
}
