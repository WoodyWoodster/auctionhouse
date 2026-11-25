import { LockKeyholeIcon } from 'lucide-react'
import type { FormEventHandler, ReactNode } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { CARD_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'

interface AuthPageProps {
  title: string
  reason: string
  submitLabel: string
  submittingLabel: string
  isSubmitting: boolean
  formError: string | null
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
  footer: ReactNode
}

export function AuthPage({
  title,
  reason,
  submitLabel,
  submittingLabel,
  isSubmitting,
  formError,
  onSubmit,
  children,
  footer,
}: AuthPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-start px-4 py-8 sm:py-16">
      <div className={cn(CARD_CLASS, 'p-6 sm:p-8')}>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-muted-foreground">{reason}</p>
        <form
          noValidate
          onSubmit={onSubmit}
          aria-busy={isSubmitting}
          className="mt-6"
        >
          <FieldGroup>
            <FormAlert message={formError} />
            {children}
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="h-12 w-full text-base"
            >
              {isSubmitting ? submittingLabel : submitLabel}
            </Button>
          </FieldGroup>
        </form>
      </div>
      <p className="mt-6 text-center text-muted-foreground">{footer}</p>
      <p className="mt-6 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <LockKeyholeIcon aria-hidden="true" className="size-4 shrink-0" />
        When you buy, you pay once on a page hosted by Stripe.
      </p>
    </main>
  )
}
