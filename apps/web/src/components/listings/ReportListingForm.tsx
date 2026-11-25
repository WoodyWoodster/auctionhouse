import { MAX_REPORT_DETAILS_LENGTH, ReportReason } from '@auctionhouse/domain'
import { useEffect, useRef } from 'react'
import { ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import { REPORT_REASON_LABEL } from '@auctionhouse/api-client'
import {
  REPORT_OUTCOME,
  type ReportOutcome,
  describeListingReportFailure,
  isAlreadyReported,
  reportListing,
} from '#/lib/marketplace/reports'
import {
  validateReportDetails,
  validateReportReason,
} from '#/lib/marketplace/validation'

const FIELD = { reason: 'reason', details: 'details' } as const

const REASONS = Object.values(ReportReason)

const REASON_CHOICES = REASONS.map((reason) => ({
  value: reason,
  label: REPORT_REASON_LABEL[reason],
}))

interface ReportListingFormProps {
  listingId: string
  onCancel: () => void
  onFinished: (outcome: ReportOutcome) => void
}

export function ReportListingForm({
  listingId,
  onCancel,
  onFinished,
}: ReportListingFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    initialValues: { [FIELD.reason]: '', [FIELD.details]: '' },
    validators: {
      [FIELD.reason]: validateReportReason,
      [FIELD.details]: validateReportDetails,
    },
    submit: async (values) => {
      const reason = REASONS.find((candidate) => candidate === values.reason)
      if (reason === undefined) {
        return validateReportReason('')
      }
      const result = await reportListing(
        listingId,
        reason,
        values.details.trim(),
      )
      if (result.ok) {
        onFinished(REPORT_OUTCOME.sent)
        return null
      }
      if (isAlreadyReported(result.failure)) {
        onFinished(REPORT_OUTCOME.alreadyReported)
        return null
      }
      return describeListingReportFailure(result.failure)
    },
    onSuccess: () => undefined,
  })

  useEffect(() => {
    if (formRef.current !== null) {
      focusNamedField(formRef.current, FIELD.reason)
    }
  }, [])

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="w-full"
    >
      <FieldGroup className="gap-4">
        <FormAlert message={form.formError} />
        <ChoiceField
          legend="What is wrong with this listing?"
          name={FIELD.reason}
          choices={REASON_CHOICES}
          value={form.values.reason}
          onChange={(value) => form.setValue(FIELD.reason, value)}
          disabled={form.isSubmitting}
          error={form.errors.reason}
        />
        <TextAreaField
          label="Details (optional)"
          name={FIELD.details}
          value={form.values.details}
          onChange={(value) => form.setValue(FIELD.details, value)}
          disabled={form.isSubmitting}
          error={form.errors.details}
          maxLength={MAX_REPORT_DETAILS_LENGTH}
          required={false}
          hint="Only Auctionhouse staff read this. The seller is not told who reported the listing."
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
