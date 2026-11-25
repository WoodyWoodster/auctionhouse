import { useRouter } from '@tanstack/react-router'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextField } from '#/components/forms/TextField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { useForm } from '#/lib/forms/use-form'
import { describeShipFailure, shipSale } from '#/lib/marketplace/selling'
import { validateTrackingNumber } from '#/lib/marketplace/validation'

export function ShipForm({ subOrderId }: { subOrderId: string }) {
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
      className="max-w-sm"
    >
      <FieldGroup className="gap-4">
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
          hint="The buyer sees this number."
        />
        <Button
          type="submit"
          size="lg"
          disabled={form.isSubmitting}
          className="h-11 w-full sm:w-fit sm:px-4"
        >
          {form.isSubmitting ? 'Saving…' : 'Mark as shipped'}
        </Button>
      </FieldGroup>
    </form>
  )
}
