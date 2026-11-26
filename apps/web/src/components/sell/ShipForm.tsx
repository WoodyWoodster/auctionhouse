import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { describeShipFailure, shipSale } from '#/lib/marketplace/selling'
import { validateTrackingNumber } from '#/lib/marketplace/validation'

interface ShipFormProps {
  subOrderId: string
  note: string
}

export function ShipForm({ subOrderId, note }: ShipFormProps) {
  const router = useRouter()
  const form = useForm({
    initialValues: { trackingNumber: '' },
    validators: { trackingNumber: validateTrackingNumber },
    submit: async ({ trackingNumber }) => {
      const result = await shipSale(subOrderId, trackingNumber.trim())
      if (!result.ok) {
        await router.invalidate()
        return describeShipFailure(result.failure)
      }
      return null
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      aria-label="Mark this sale as shipped"
    >
      <FieldGroup className="gap-3">
        <FormAlert message={form.formError} />
        <TextField
          label="Tracking number"
          name="trackingNumber"
          type="text"
          autoComplete="off"
          value={form.values.trackingNumber}
          onChange={(value) => form.setValue('trackingNumber', value)}
          disabled={form.isSubmitting}
          error={form.errors.trackingNumber}
          hint="From your postage label."
        />
        <div className="flex flex-col gap-x-4 gap-y-2 sm:flex-row sm:items-center">
          <Button
            type="submit"
            disabled={form.isSubmitting}
            className="w-full shrink-0 sm:w-fit"
          >
            {form.isSubmitting ? 'Saving…' : 'Mark as shipped'}
          </Button>
          <p role="status" className="type-small text-muted-foreground">
            {note}
          </p>
        </div>
      </FieldGroup>
    </form>
  )
}
