import { MAX_EMAIL_LENGTH } from '@auctionhouse/domain'
import type { AccountToReview } from '@auctionhouse/api-client'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import {
  describeFindAccountFailure,
  findAccountByEmail,
} from '#/lib/marketplace/admin'
import { validateAccountEmail } from '#/lib/marketplace/validation'

const EMAIL_FIELD = 'email'

interface FindAccountFormProps {
  onFound: (account: AccountToReview) => void
}

export function FindAccountForm({ onFound }: FindAccountFormProps) {
  const form = useForm({
    initialValues: { [EMAIL_FIELD]: '' },
    validators: { [EMAIL_FIELD]: validateAccountEmail },
    submit: async ({ email }) => {
      const result = await findAccountByEmail(email.trim())
      if (!result.ok) {
        return describeFindAccountFailure(result.failure)
      }
      onFound(result.value)
      return null
    },
    onSuccess: () => undefined,
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="max-w-prose"
    >
      <FieldGroup className="gap-3">
        <FormAlert message={form.formError} />
        <TextField
          label="Find an account by email address"
          name={EMAIL_FIELD}
          type="email"
          autoComplete="off"
          value={form.values.email}
          onChange={(value) => form.setValue(EMAIL_FIELD, value)}
          disabled={form.isSubmitting}
          error={form.errors.email}
          maxLength={MAX_EMAIL_LENGTH}
          hint="For an account that is not in the list. Enter the full address it signs in with."
        />
        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={form.isSubmitting}
          className="w-fit"
        >
          {form.isSubmitting ? 'Finding…' : 'Find account'}
        </Button>
      </FieldGroup>
    </form>
  )
}
