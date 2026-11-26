import { FunnelStage } from '@auctionhouse/domain'
import type { Funnel, FunnelStepCount } from '@auctionhouse/api-client'
import {
  FUNNEL_STAGE_LABEL,
  formatShare,
  stepRate,
} from '#/lib/marketplace/admin'
import { cn } from '#/lib/utils'
import { AdminSection } from './AdminSection'
import { AdminTable, CELL_CLASS, NUMBER_CELL_CLASS } from './AdminTable'
import { ADMIN_SECTION } from './admin-sections'

const NO_RATE = 'Not enough data'
const NOT_APPLICABLE = 'Not applicable'
const NOT_APPLICABLE_MARK = '–'

function baseRate(
  steps: readonly FunnelStepCount[],
  index: number,
  baseStage: FunnelStage,
): string | null {
  const baseIndex = steps.findIndex((step) => step.stage === baseStage)
  const base = steps[baseIndex]
  const current = steps[index]
  if (base === undefined || current === undefined || index <= baseIndex) {
    return null
  }
  return base.count === 0 ? NO_RATE : formatShare(current.count / base.count)
}

function RateCell({ rate }: { rate: string | null }) {
  return (
    <td className={NUMBER_CELL_CLASS}>
      {rate ?? (
        <>
          <span aria-hidden="true" className="text-subtle">
            {NOT_APPLICABLE_MARK}
          </span>
          <span className="sr-only">{NOT_APPLICABLE}</span>
        </>
      )}
    </td>
  )
}

interface FunnelStepsProps {
  caption: string
  steps: readonly FunnelStepCount[]
  baseStage: FunnelStage
}

function FunnelSteps({ caption, steps, baseStage }: FunnelStepsProps) {
  const columns = [
    { label: 'Step' },
    { label: 'Count', isNumber: true },
    { label: 'Of previous step', isNumber: true },
    {
      label: `Of ${FUNNEL_STAGE_LABEL[baseStage].toLowerCase()}`,
      isNumber: true,
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <h3 className="font-semibold">{caption}</h3>
      <AdminTable caption={caption} columns={columns} className="min-w-md">
        {steps.map((step, index) => (
          <tr key={step.stage}>
            <th scope="row" className={cn(CELL_CLASS, 'text-left font-medium')}>
              {FUNNEL_STAGE_LABEL[step.stage]}
            </th>
            <td className={NUMBER_CELL_CLASS}>{step.count}</td>
            <RateCell
              rate={index === 0 ? null : (stepRate(steps, index) ?? NO_RATE)}
            />
            <RateCell rate={baseRate(steps, index, baseStage)} />
          </tr>
        ))}
      </AdminTable>
    </div>
  )
}

export function FunnelTable({ funnel }: { funnel: Funnel }) {
  return (
    <AdminSection
      id={ADMIN_SECTION.conversion}
      count={null}
      summary={`How far visitors and sellers got over the last ${funnel.days} days. Views are counted per page load, not per person, and include automated visitors.`}
    >
      <div className="grid gap-4 xl:grid-cols-2">
        <FunnelSteps
          caption="Buyers"
          steps={funnel.buyer}
          baseStage={FunnelStage.ListingViews}
        />
        <FunnelSteps
          caption="Sellers"
          steps={funnel.seller}
          baseStage={FunnelStage.SellersRegistered}
        />
      </div>
    </AdminSection>
  )
}
