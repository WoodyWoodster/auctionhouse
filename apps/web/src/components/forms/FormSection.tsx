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
      <div>
        <p aria-hidden="true" className="type-caption text-subtle">
          Step {step}
        </p>
        <h3 id={headingId} className="mt-1 type-title-sm">
          {title}
        </h3>
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
      {children}
    </div>
  )
}
