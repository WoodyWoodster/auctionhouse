import { PROBLEM_WINDOW_DAYS, TraderStatus } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { BanknoteIcon, ReceiptTextIcon, ShoppingBagIcon } from 'lucide-react'
import { CHOICE_LAYOUT, ChoiceField } from '#/components/forms/ChoiceField'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { ProgressSteps } from '#/components/marketplace/ProgressSteps'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { CARD_CLASS } from '#/lib/layout'
import { NEW_SELLER_STEPS } from '#/lib/marketplace/seller-setup'
import { cn } from '#/lib/utils'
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

const SELLER_POINTS = [
  {
    icon: ShoppingBagIcon,
    title: 'One cart, many sellers',
    detail:
      'A buyer who came for another seller’s item can add yours and pay for both at once.',
  },
  {
    icon: BanknoteIcon,
    title: 'Paid after delivery, through Stripe',
    detail: `You are paid when the buyer confirms delivery, or ${PROBLEM_WINDOW_DAYS} days after it arrives if they do not.`,
  },
  {
    icon: ReceiptTextIcon,
    title: 'The fee is on every sale, in plain sight',
    detail:
      'Each sale shows the item price, shipping, the marketplace fee and exactly what you receive.',
  },
] as const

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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:gap-x-16">
      <div className="flex flex-col gap-8 lg:pt-4">
        <div>
          <h1
            id="become-seller-heading"
            className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl"
          >
            Open your shop on Krimsy
          </h1>
          <p className="mt-4 max-w-prose text-lg text-muted-foreground">
            Buyers fill one cart from many independent sellers and pay once.
            Your items sit in that cart next to everyone else's, and you ship
            only what is yours.
          </p>
        </div>
        <ProgressSteps
          label="Steps to your first sale"
          steps={NEW_SELLER_STEPS}
          className="max-w-xl"
        />
        <ul className="flex max-w-prose flex-col gap-4">
          {SELLER_POINTS.map((point) => (
            <li key={point.title} className="flex items-start gap-3">
              <point.icon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              <p className="leading-snug">
                <span className="block font-semibold">{point.title}</span>
                <span className="text-muted-foreground">{point.detail}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
      <section
        aria-labelledby="become-seller-form-heading"
        className={cn(CARD_CLASS, 'p-6 sm:p-8')}
      >
        <h2
          id="become-seller-form-heading"
          className="font-display text-2xl font-bold tracking-tight"
        >
          Create your shop
        </h2>
        <p className="mt-2 text-muted-foreground">
          Two answers and you can start drafting listings straight away.
        </p>
        <form
          noValidate
          onSubmit={form.handleSubmit}
          aria-busy={form.isSubmitting}
          className="mt-6"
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
              size="lg"
              disabled={form.isSubmitting}
              className="h-12 w-full text-base"
            >
              {form.isSubmitting ? 'Creating profile…' : 'Create seller profile'}
            </Button>
          </FieldGroup>
        </form>
      </section>
    </div>
  )
}
