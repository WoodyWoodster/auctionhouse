import { TRADER_STATUS_LABEL } from '@auctionhouse/api-client'
import { TraderStatus } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { CHOICE_LAYOUT, ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { LANDING_ANCHOR } from '#/components/sell-landing/landing-anchors'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { PANEL_CLASS } from '#/lib/layout'
import {
  describeRegisterFailure,
  registerSeller,
} from '#/lib/marketplace/selling'
import {
  alwaysValid,
  validateDisplayName,
} from '#/lib/marketplace/validation'
import { cn } from '#/lib/utils'

const TRADER_CHOICES = Object.values(TraderStatus).map((value) => ({
  value,
  label: TRADER_STATUS_LABEL[value],
}))

const HEADING_ID = 'become-seller-form-heading'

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
      id={LANDING_ANCHOR.createShop}
      aria-labelledby={HEADING_ID}
      className={cn(PANEL_CLASS, 'scroll-mt-6 p-5 sm:p-6')}
    >
      <h2 id={HEADING_ID} className="type-title-md">
        Create your shop
      </h2>
      <p className="mt-1 text-muted-foreground">
        Two answers, then you can draft your first listing.
      </p>
      <form
        noValidate
        onSubmit={form.handleSubmit}
        aria-busy={form.isSubmitting}
        className="mt-5"
      >
        <FieldGroup>
          <FormAlert message={form.formError} />
          <TextField
            label="Shop name"
            name="displayName"
            type="text"
            autoComplete="organization"
            value={form.values.displayName}
            onChange={(value) => form.setValue('displayName', value)}
            disabled={form.isSubmitting}
            error={form.errors.displayName}
            hint="Buyers see this name on your listings and your shop page."
          />
          <ChoiceField
            legend="You are selling as"
            name="traderStatus"
            choices={TRADER_CHOICES}
            value={form.values.traderStatus}
            onChange={(value) => form.setValue('traderStatus', value)}
            disabled={form.isSubmitting}
            layout={CHOICE_LAYOUT.cards}
          />
          <Button
            type="submit"
            variant="brand"
            size="lg"
            disabled={form.isSubmitting}
            className="w-full"
          >
            {form.isSubmitting ? 'Creating shop…' : 'Create shop'}
          </Button>
        </FieldGroup>
      </form>
    </section>
  )
}
