import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import {
  describeReportFailure,
  reportProblem,
} from '#/lib/marketplace/buying'
import { PROBLEM_REPORT_LIMITS } from '@auctionhouse/api-client'
import { validateProblemDescription } from '#/lib/marketplace/validation'

const DESCRIPTION_FIELD = 'description'

interface ReportProblemFormProps {
  subOrderId: string
  onCancel: () => void
  onReported: () => void
}

export function ReportProblemForm({
  subOrderId,
  onCancel,
  onReported,
}: ReportProblemFormProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    initialValues: { [DESCRIPTION_FIELD]: '' },
    validators: { [DESCRIPTION_FIELD]: validateProblemDescription },
    submit: async ({ description }) => {
      const result = await reportProblem(subOrderId, description.trim())
      if (!result.ok) {
        await router.invalidate()
        return describeReportFailure(result.failure)
      }
      return null
    },
    onSuccess: async () => {
      await router.invalidate()
      onReported()
    },
  })

  useEffect(() => {
    if (formRef.current !== null) {
      focusNamedField(formRef.current, DESCRIPTION_FIELD)
    }
  }, [])

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="w-full max-w-prose rounded-xl border bg-muted/50 p-4 sm:p-5"
    >
      <FieldGroup className="gap-4">
        <FormAlert message={form.formError} />
        <TextAreaField
          label="What went wrong?"
          name={DESCRIPTION_FIELD}
          value={form.values.description}
          onChange={(value) => form.setValue(DESCRIPTION_FIELD, value)}
          disabled={form.isSubmitting}
          error={form.errors.description}
          maxLength={PROBLEM_REPORT_LIMITS.descriptionMaxLength}
          hint={`Use at least ${PROBLEM_REPORT_LIMITS.descriptionMinLength} characters. The seller and Krimsy staff can read this. Sending it pauses payment to the seller until staff review it.`}
        />
        <div className="flex flex-wrap gap-3">
          <Button
            type="submit"
            size="lg"
            disabled={form.isSubmitting}
            className="h-11 px-4"
          >
            {form.isSubmitting ? 'Sending…' : 'Send report'}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onCancel}
            disabled={form.isSubmitting}
            className="h-11 px-4"
          >
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
