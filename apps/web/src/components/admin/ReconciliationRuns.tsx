import type { ReconciliationRun } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { AdminTable } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'
import {
  RECONCILIATION_COLUMNS,
  ReconciliationRunRow,
} from './ReconciliationRunRow'

const COUNT_NOTE = 'with drift'

interface ReconciliationRunsProps {
  runs: readonly ReconciliationRun[]
  count: number
}

export function ReconciliationRuns({ runs, count }: ReconciliationRunsProps) {
  return (
    <AdminSection
      id={ADMIN_SECTION.reconciliation}
      count={count}
      countNote={COUNT_NOTE}
      summary={
        runs.length === 0
          ? 'No reconciliation has run yet.'
          : `Latest ${runs.length} comparisons of Stripe against the ledger, newest first.`
      }
    >
      {runs.length === 0 ? null : (
        <AdminTable
          caption="Reconciliation runs"
          columns={RECONCILIATION_COLUMNS}
          className="min-w-3xl"
        >
          {runs.map((run) => (
            <ReconciliationRunRow key={run.id} run={run} />
          ))}
        </AdminTable>
      )}
    </AdminSection>
  )
}
