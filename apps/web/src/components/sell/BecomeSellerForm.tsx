import { TraderStatus } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import {
  describeRegisterFailure,
  registerSeller,
} from '#/lib/marketplace/selling'
import {
  alwaysValid,
  validateDisplayName,
} from '#/lib/marketplace/validation'

const TRADER_CHOICES = Object.values(TraderStatus).map((value) => ({
  value,
  label: TRADER_STATUS_LABEL[value],
}))

function traderStatusFrom(value: string): TraderStatus {
  return value === TraderStatus.Trader
    ? TraderStatus.Trader
    : TraderStatus.Private
}

export function BecomeSellerForm() {
  const router = useRouter()
  const form = useForm({
    initialValues: { displayName: '', traderStatus: TraderStatus.Private },
    validators: { displayName: validateDisplayName, traderStatus: alwaysValid },
    submit: async ({ displayName, traderStatus }) => {
      const result = await registerSeller({
        displayName: displayName.trim(),
        traderStatus: traderStatusFrom(traderStatus),
      })
      return result.ok ? null : describeRegisterFailure(result.failure)
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <section
      aria-labelledby="become-seller-heading"
      className="mx-auto w-full max-w-md rounded-2xl border bg-card p-6 shadow-card sm:p-8"
    >
      <h1
        id="become-seller-heading"
        className="font-display text-3xl font-bold tracking-tight"
      >
        Start selling
      </h1>
      <p className="mt-3 text-muted-foreground">
        Set up a seller profile. You can save draft listings straight away.
      </p>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="mt-8"
      >
        <FieldGroup>
          <FormAlert message={form.formError} />
          <TextField
            label="Seller name"
            name="displayName"
            type="text"
            autoComplete="organization"
            value={form.values.displayName}
            onChange={(value) => form.setValue('displayName', value)}
            disabled={form.isSubmitting}
            error={form.errors.displayName}
            hint="Buyers see this name."
          />
          <ChoiceField
            legend="You are selling as"
            name="traderStatus"
            choices={TRADER_CHOICES}
            value={form.values.traderStatus}
            onChange={(value) => form.setValue('traderStatus', value)}
            disabled={form.isSubmitting}
          />
          <Button
            type="submit"
            size="lg"
            disabled={form.isSubmitting}
            className="h-11 w-full"
          >
            {form.isSubmitting ? 'Creating profile…' : 'Create seller profile'}
          </Button>
        </FieldGroup>
      </form>
    </section>
  )
}
