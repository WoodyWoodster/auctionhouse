import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { ListingReport } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { AdminTable } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'
import { REPORT_COLUMNS, ReportRow } from './ReportRow'

const SUMMARY =
  'Listings reported by users, flagged by screening, or sent back by a seller for review. Oldest first.'
const EMPTY_SUMMARY = 'No listing reports are waiting.'

interface ReportQueueProps {
  reports: readonly ListingReport[]
  count: number
}

export function ReportQueue({ reports, count }: ReportQueueProps) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      id={ADMIN_SECTION.reports}
      count={count}
      summary={reports.length === 0 ? EMPTY_SUMMARY : SUMMARY}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {reports.length === 0 ? null : (
        <AdminTable
          caption="Open listing reports"
          columns={REPORT_COLUMNS}
          className="min-w-3xl"
        >
          {reports.map((report) => (
            <ReportRow
              key={report.id}
              report={report}
              onResolved={notice.announce}
            />
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
