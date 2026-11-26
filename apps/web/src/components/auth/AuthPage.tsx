import type { FormEventHandler, ReactNode } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { PAGE_TITLE_CLASS } from '#/lib/layout'
import type { AuthCopy } from './auth-intent'

interface AuthPageProps {
  copy: AuthCopy
  submitLabel: string
  submittingLabel: string
  isSubmitting: boolean
  formError: string | null
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
  note?: ReactNode
  switchPrompt: string
  switchLink: ReactNode
}

export function AuthPage({
  copy,
  submitLabel,
  submittingLabel,
  isSubmitting,
  formError,
  onSubmit,
  children,
  note,
  switchPrompt,
  switchLink,
}: AuthPageProps) {
  return (
    <main className="mx-auto w-full max-w-108 flex-1 px-4 py-8 sm:py-16">
      <div className="sm:rounded-lg sm:border sm:bg-card sm:p-8">
        <h1 className={PAGE_TITLE_CLASS}>{copy.title}</h1>
        <p className="mt-2 text-muted-foreground">{copy.reason}</p>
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
              className="w-full"
            >
              {isSubmitting ? submittingLabel : submitLabel}
            </Button>
            {note === undefined ? null : (
              <p className="type-small text-muted-foreground">{note}</p>
            )}
          </FieldGroup>
        </form>
        <p className="mt-6 border-t pt-6 type-ui text-muted-foreground">
          {switchPrompt} {switchLink}
        </p>
      </div>
    </main>
  )
}
