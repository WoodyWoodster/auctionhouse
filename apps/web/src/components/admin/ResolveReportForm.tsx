import { MAX_REPORT_DETAILS_LENGTH } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import { describeResolveReportFailure } from '#/lib/marketplace/admin'
import {
  REPORT_ACTION,
  REPORT_ACTION_DETAILS,
  type ReportAction,
  isAlreadyHandled,
} from '#/lib/marketplace/admin-actions'

const TEXT_FIELD = 'text'

interface ResolveReportFormProps {
  reportId: string
  action: ReportAction
  onCancel: () => void
  onResolved: (notice: string) => void
}

export function ResolveReportForm({
  reportId,
  action,
  onCancel,
  onResolved,
}: ResolveReportFormProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const details = REPORT_ACTION_DETAILS[action]
  const form = useForm({
    initialValues: { [TEXT_FIELD]: '' },
    validators: { [TEXT_FIELD]: details.validate },
    submit: async ({ text }) => {
      const result = await details.send(reportId, text.trim())
      if (result.ok) {
        onResolved(details.done)
        return null
      }
      const message = describeResolveReportFailure(result.failure)
      if (isAlreadyHandled(result.failure)) {
        onResolved(message)
        return null
      }
      return message
    },
    onSuccess: () => router.invalidate(),
  })

  useEffect(() => {
    if (formRef.current !== null) {
      focusNamedField(formRef.current, TEXT_FIELD)
    }
  }, [])

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="max-w-prose"
    >
      <FieldGroup className="gap-3">
        <FormAlert message={form.formError} />
        <TextAreaField
          label={details.fieldLabel}
          name={TEXT_FIELD}
          value={form.values.text}
          onChange={(value) => form.setValue(TEXT_FIELD, value)}
          disabled={form.isSubmitting}
          error={form.errors.text}
          maxLength={MAX_REPORT_DETAILS_LENGTH}
          hint={details.hint}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            type="submit"
            size="sm"
            variant={
              action === REPORT_ACTION.takeDown ? 'danger-outline' : 'default'
            }
            disabled={form.isSubmitting}
          >
            {form.isSubmitting ? details.submitting : details.submit}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCancel}
            disabled={form.isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
