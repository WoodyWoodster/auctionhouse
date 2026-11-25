import { MAX_MESSAGE_LENGTH } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { SendIcon } from 'lucide-react'
import { useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { TextAreaField } from '#/components/forms/TextAreaField'
import { Button } from '#/components/ui/button'
import { FieldGroup } from '#/components/ui/field'
import { focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import {
  describeSendMessageFailure,
  sendMessage,
} from '#/lib/marketplace/messaging'
import { validateMessage } from '#/lib/marketplace/validation'

const BODY_FIELD = 'body'

interface ComposeMessageProps {
  conversationId: string
  otherPartyName: string
}

export function ComposeMessage({
  conversationId,
  otherPartyName,
}: ComposeMessageProps) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const form = useForm({
    initialValues: { [BODY_FIELD]: '' },
    validators: { [BODY_FIELD]: validateMessage },
    submit: async ({ body }) => {
      const result = await sendMessage(conversationId, body.trim())
      if (formRef.current !== null) {
        focusNamedField(formRef.current, BODY_FIELD)
      }
      return result.ok ? null : describeSendMessageFailure(result.failure)
    },
    onSuccess: () => router.invalidate(),
  })

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="rounded-2xl border bg-card p-4 shadow-control sm:p-5"
    >
      <FieldGroup className="gap-4">
        <FormAlert message={form.formError} />
        <TextAreaField
          label={`Message to ${otherPartyName}`}
          name={BODY_FIELD}
          value={form.values.body}
          onChange={(value) => form.setValue(BODY_FIELD, value)}
          disabled={false}
          readOnly={form.isSubmitting}
          error={form.errors.body}
          maxLength={MAX_MESSAGE_LENGTH}
          hint={`Up to ${MAX_MESSAGE_LENGTH} characters. Keep payment on Krimsy so your purchase stays protected.`}
        />
        <Button
          type="submit"
          size="lg"
          disabled={form.isSubmitting}
          className="h-12 w-full px-6 text-base sm:w-fit"
        >
          <SendIcon aria-hidden="true" />
          {form.isSubmitting ? 'Sending…' : 'Send message'}
        </Button>
      </FieldGroup>
    </form>
  )
}
