import type { Funnel, FunnelStepCount } from '@auctionhouse/api-client'
import { FUNNEL_STAGE_LABEL, stepRate } from '#/lib/marketplace/admin'
import { cn } from '#/lib/utils'
import { AdminSection } from './AdminSection'
import { AdminTable, CELL_CLASS, NUMBER_CELL_CLASS } from './AdminTable'

const COLUMNS = [
  { label: 'Step' },
  { label: 'Count', isNumber: true },
  { label: 'From previous step', isNumber: true },
] as const

const NO_RATE = 'Not enough data'
const FIRST_STEP = 'Start'

function FunnelSteps({
  caption,
  steps,
}: {
  caption: string
  steps: readonly FunnelStepCount[]
}) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-base font-bold">{caption}</h3>
      <AdminTable caption={caption} columns={COLUMNS}>
        {steps.map((step, index) => (
          <tr key={step.stage}>
            <th scope="row" className={cn(CELL_CLASS, 'text-left')}>
              {FUNNEL_STAGE_LABEL[step.stage]}
            </th>
            <td className={NUMBER_CELL_CLASS}>{step.count}</td>
            <td className={NUMBER_CELL_CLASS}>
              {index === 0 ? FIRST_STEP : (stepRate(steps, index) ?? NO_RATE)}
            </td>
          </tr>
        ))}
      </AdminTable>
    </div>
  )
}

export function FunnelTable({ funnel }: { funnel: Funnel }) {
  return (
    <AdminSection
      title="Conversion"
      summary={`How far visitors and sellers got over the last ${funnel.days} days. Views are counted per page load, not per person, and include automated visitors.`}
    >
      <FunnelSteps caption="Buyers" steps={funnel.buyer} />
      <FunnelSteps caption="Sellers" steps={funnel.seller} />
    </AdminSection>
  )
}
