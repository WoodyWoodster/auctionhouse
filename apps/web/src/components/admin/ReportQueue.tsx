import { useAnnouncement } from '#/lib/forms/use-announcement'
import type { ListingReport } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { ReportCard } from './ReportCard'

function summary(count: number): string {
  return count === 1 ? '1 open report' : `${count} open reports`
}

export function ReportQueue({ reports }: { reports: readonly ListingReport[] }) {
  const notice = useAnnouncement<HTMLParagraphElement>()

  return (
    <AdminSection
      title="Open reports"
      summary={`${summary(reports.length)}, oldest first.`}
      notice={notice.message}
      noticeRef={notice.targetRef}
    >
      {reports.length === 0 ? null : (
        <ul className="rounded-md border">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onResolved={notice.announce}
            />
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
