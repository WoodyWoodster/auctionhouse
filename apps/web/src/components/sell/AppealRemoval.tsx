import { MAX_REPORT_DETAILS_LENGTH } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import {
  appealRemoval,
  describeAppealFailure,
} from '#/lib/marketplace/selling'
import { validateAppealNote } from '#/lib/marketplace/validation'
import { cn } from '#/lib/utils'

export function AppealRemoval({ listingId }: { listingId: string }) {
  const router = useRouter()
  const [isSent, setIsSent] = useState(false)
  const form = useForm({
    initialValues: { note: '' },
    validators: { note: validateAppealNote },
    submit: async ({ note }) => {
      const result = await appealRemoval(listingId, note.trim())
      return result.ok ? null : describeAppealFailure(result.failure)
    },
    onSuccess: async () => {
      setIsSent(true)
      await router.invalidate()
    },
  })

  if (isSent) {
    return (
      <p role="status" className="text-sm font-medium text-foreground">
        Review requested. A member of staff will look at this listing and
        either put it back on sale or explain why it stays removed.
      </p>
    )
  }

  return (
    <details>
      <summary
        className={cn(
          TEXT_LINK_CLASS,
          'flex min-h-8 w-fit cursor-pointer items-center text-sm',
        )}
      >
        Think this is a mistake? Ask for a review
      </summary>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        aria-label="Ask for a review of this removal"
        className="mt-3"
      >
        <FieldGroup className="gap-4">
          <FormAlert message={form.formError} />
          <TextAreaField
            label="Why should this listing be allowed?"
            name="note"
            value={form.values.note}
            onChange={(value) => form.setValue('note', value)}
            disabled={form.isSubmitting}
            error={form.errors.note}
            maxLength={MAX_REPORT_DETAILS_LENGTH}
            hint="A person reads this, not a program. Say what the item really is."
          />
          <Button
            type="submit"
            disabled={form.isSubmitting}
            className="w-fit"
          >
            {form.isSubmitting ? 'Sending…' : 'Ask for a review'}
          </Button>
        </FieldGroup>
      </form>
    </details>
  )
}
