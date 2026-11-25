import type { FormEventHandler, ReactNode } from 'react'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'

interface AuthPageProps {
  title: string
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
  submitLabel,
  submittingLabel,
  isSubmitting,
  formError,
  onSubmit,
  children,
  footer,
}: AuthPageProps) {
  return (
    <main className="mx-auto w-full max-w-sm flex-1 px-4 py-12 sm:py-20">
      <h1 className="font-display text-3xl font-bold tracking-tight">
        {title}
      </h1>
      <form
        noValidate
        onSubmit={onSubmit}
        aria-busy={isSubmitting}
        className="mt-8"
      >
        <FieldGroup>
          {formError !== null ? (
            <Alert variant="destructive">
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          {children}
          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="h-11 w-full"
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </FieldGroup>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">{footer}</p>
    </main>
  )
}
