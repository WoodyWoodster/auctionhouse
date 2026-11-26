import { Heading } from '#/components/common/Heading'
import { Panel } from '#/components/common/Panel'
import { cn } from '#/lib/utils'

export interface ArithmeticRow {
  label: string
  amount: string
  isResult?: boolean
}

interface ArithmeticProps {
  title: string
  rows: readonly ArithmeticRow[]
  note?: string
}

export function Arithmetic({ title, rows, note }: ArithmeticProps) {
  return (
    <Panel as="section" aria-label={title}>
      <Heading level={3} size="sm">
        {title}
      </Heading>
      <dl className="mt-3">
        {rows.map((row) => (
          <div
            key={row.label}
            className={cn(
              'flex items-baseline justify-between gap-6 py-2',
              row.isResult === true
                ? 'border-t border-border-strong pt-3 font-semibold'
                : 'type-ui',
            )}
          >
            <dt
              className={cn(row.isResult !== true && 'text-muted-foreground')}
            >
              {row.label}
            </dt>
            <dd className="shrink-0 tabular-nums">{row.amount}</dd>
          </div>
        ))}
      </dl>
      {note === undefined ? null : (
        <p className="mt-2 type-small text-muted-foreground">{note}</p>
      )}
    </Panel>
  )
}
