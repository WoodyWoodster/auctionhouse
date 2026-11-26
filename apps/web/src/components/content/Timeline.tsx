export interface TimelineStep {
  title: string
  detail: string
}

interface TimelineProps {
  steps: readonly TimelineStep[]
  label: string
}

export function Timeline({ steps, label }: TimelineProps) {
  return (
    <ol aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3 border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
        >
          <span
            aria-hidden="true"
            className="font-semibold text-subtle tabular-nums"
          >
            {index + 1}
          </span>
          <div>
            <p className="font-medium">{step.title}</p>
            <p className="mt-1 text-muted-foreground">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
