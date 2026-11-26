import { CheckIcon } from 'lucide-react'
import { STEP_STATE, type StepState } from '#/lib/progress'
import { cn } from '#/lib/utils'
import type { TimelineStep } from './package-timeline'

const STATE_PREFIX: Record<StepState, string> = {
  [STEP_STATE.done]: 'Done: ',
  [STEP_STATE.current]: 'Now: ',
  [STEP_STATE.upcoming]: 'Later: ',
}

const LABEL_CLASS: Record<StepState, string> = {
  [STEP_STATE.done]: 'text-foreground',
  [STEP_STATE.current]: 'font-semibold text-foreground',
  [STEP_STATE.upcoming]: 'text-muted-foreground',
}

const REACHED_MARKER_CLASS = 'border-primary bg-primary text-primary-foreground'
const UPCOMING_MARKER_CLASS = 'border-border-strong bg-card'

function isReached(step: TimelineStep | undefined): boolean {
  return step !== undefined && step.state !== STEP_STATE.upcoming
}

export function PackageTimeline({ steps }: { steps: readonly TimelineStep[] }) {
  return (
    <ol
      aria-label="Progress of this package"
      className="flex flex-col sm:grid sm:auto-cols-fr sm:grid-flow-col"
    >
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.state === STEP_STATE.current ? 'step' : undefined}
          className="relative flex gap-3 pb-4 last:pb-0 sm:flex-col sm:gap-2 sm:pr-4 sm:pb-0"
        >
          {index === steps.length - 1 ? null : (
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-5 bottom-0 left-2.5 w-px sm:top-2.5 sm:right-1 sm:bottom-auto sm:left-6 sm:h-px sm:w-auto',
                isReached(steps[index + 1]) ? 'bg-primary' : 'bg-border-strong',
              )}
            />
          )}
          <span
            aria-hidden="true"
            className={cn(
              'flex size-5 shrink-0 items-center justify-center rounded-full border',
              isReached(step) ? REACHED_MARKER_CLASS : UPCOMING_MARKER_CLASS,
            )}
          >
            {isReached(step) ? (
              <CheckIcon className="size-3" strokeWidth={3} />
            ) : null}
          </span>
          <span className="flex flex-wrap items-baseline gap-x-2 sm:flex-col">
            <span className={cn('type-ui', LABEL_CLASS[step.state])}>
              <span className="sr-only">{STATE_PREFIX[step.state]}</span>
              {step.label}
            </span>
            {step.date === null ? null : (
              <span className="type-small text-muted-foreground tabular-nums">
                {step.date}
              </span>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}
