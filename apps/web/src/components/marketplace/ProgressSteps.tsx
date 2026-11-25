import { CheckIcon } from 'lucide-react'
import {
  type ProgressStep,
  STEP_STATE,
  type StepState,
} from '#/lib/progress'
import { cn } from '#/lib/utils'

const STATE_PREFIX: Record<StepState, string> = {
  [STEP_STATE.done]: 'Done: ',
  [STEP_STATE.current]: 'Now: ',
  [STEP_STATE.upcoming]: 'Later: ',
}

const MARKER_CLASS: Record<StepState, string> = {
  [STEP_STATE.done]: 'border-primary bg-primary text-primary-foreground',
  [STEP_STATE.current]: 'border-primary bg-card text-primary ring-4 ring-primary-soft',
  [STEP_STATE.upcoming]: 'border-border-strong bg-card text-muted-foreground',
}

const LABEL_CLASS: Record<StepState, string> = {
  [STEP_STATE.done]: 'text-foreground',
  [STEP_STATE.current]: 'font-bold text-foreground',
  [STEP_STATE.upcoming]: 'text-muted-foreground',
}

interface ProgressStepsProps {
  label: string
  steps: readonly ProgressStep[]
  className?: string
}

export function ProgressSteps({ label, steps, className }: ProgressStepsProps) {
  return (
    <ol
      aria-label={label}
      className={cn('grid auto-cols-fr grid-flow-col', className)}
    >
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.state === STEP_STATE.current ? 'step' : undefined}
          className="relative flex flex-col gap-2 pr-3 last:pr-0"
        >
          {index === steps.length - 1 ? null : (
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-[0.9375rem] right-1 left-9 h-0.5 rounded-full',
                step.state === STEP_STATE.done ? 'bg-primary' : 'bg-border-strong',
              )}
            />
          )}
          <span
            aria-hidden="true"
            className={cn(
              'flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold tabular-nums',
              MARKER_CLASS[step.state],
            )}
          >
            {step.state === STEP_STATE.done ? (
              <CheckIcon className="size-4" strokeWidth={3} />
            ) : (
              index + 1
            )}
          </span>
          <span className={cn('text-sm leading-snug', LABEL_CLASS[step.state])}>
            <span className="sr-only">{STATE_PREFIX[step.state]}</span>
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  )
}
