import { type ReactNode, useId } from 'react'

interface FormSectionProps {
  step: number
  title: string
  hint: string
  children: ReactNode
}

export function FormSection({ step, title, hint, children }: FormSectionProps) {
  const headingId = useId()
  const hintId = useId()

  return (
    <div
      role="group"
      aria-labelledby={headingId}
      aria-describedby={hintId}
      className="flex flex-col gap-5 border-t pt-6 first:border-t-0 first:pt-0"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary tabular-nums"
        >
          {step}
        </span>
        <div>
          <h3
            id={headingId}
            className="font-display text-lg leading-snug font-bold tracking-tight"
          >
            {title}
          </h3>
          <p id={hintId} className="text-sm text-muted-foreground">
            {hint}
          </p>
        </div>
      </div>
      {children}
    </div>
  )
}
