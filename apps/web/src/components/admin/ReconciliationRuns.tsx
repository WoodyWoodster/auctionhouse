import type { ReconciliationRun } from '@auctionhouse/api-client'
import { AdminSection } from './AdminSection'
import { ReconciliationRunCard } from './ReconciliationRunCard'

function summary(runs: readonly ReconciliationRun[]): string {
  if (runs.length === 0) {
    return 'No reconciliation has run yet.'
  }
  const drifting = runs.filter((run) => run.driftCount > 0).length
  return `Latest ${runs.length} comparisons of Stripe against the ledger, newest first. ${drifting} with drift.`
}

export function ReconciliationRuns({
  runs,
}: {
  runs: readonly ReconciliationRun[]
}) {
  return (
    <AdminSection title="Reconciliation" summary={summary(runs)}>
      {runs.length === 0 ? null : (
        <ul className="rounded-md border">
          {runs.map((run) => (
            <ReconciliationRunCard key={run.id} run={run} />
          ))}
        </ul>
      )}
    </AdminSection>
  )
}
