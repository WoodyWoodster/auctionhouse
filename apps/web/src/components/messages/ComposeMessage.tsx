import { MAX_MESSAGE_LENGTH } from '@auctionhouse/domain'
import { useRouter } from '@tanstack/react-router'
import { ShieldCheckIcon } from 'lucide-react'
import { type KeyboardEvent, useId, useRef } from 'react'
import { FormAlert } from '#/components/forms/FormAlert'
import { Button } from '#/components/ui/button'
import { FieldError } from '#/components/ui/field'
import { Textarea } from '#/components/ui/textarea'
import { fieldNameProps, focusNamedField } from '#/lib/forms/focus-field'
import { useForm } from '#/lib/forms/use-form'
import {
  describeSendMessageFailure,
  sendMessage,
} from '#/lib/marketplace/messaging'
import { validateMessage } from '#/lib/marketplace/validation'

const BODY_FIELD = 'body'
const COUNT_SHOWN_WITHIN = 200
const SUBMIT_KEY = 'Enter'

interface ComposeMessageProps {
  conversationId: string
  otherPartyName: string
}

export function ComposeMessage({
  conversationId,
  otherPartyName,
}: ComposeMessageProps) {
  const router = useRouter()
  const id = useId()
  const noteId = `${id}-note`
  const errorId = `${id}-error`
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
  const error = form.errors.body
  const hasError = error !== undefined
  const remaining = MAX_MESSAGE_LENGTH - form.values.body.length

  function submitOnShortcut(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === SUBMIT_KEY && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={form.handleSubmit}
      aria-busy={form.isSubmitting}
      className="border-t bg-background px-4 pt-3 pb-4 sm:px-6"
    >
      <div className="flex flex-col gap-2">
        <p
          id={noteId}
          className="flex items-start gap-1.5 type-small text-muted-foreground"
        >
          <ShieldCheckIcon
            aria-hidden="true"
            className="mt-px size-4 shrink-0 text-success"
          />
          <span>
            Keep payment on Krimsy. Orders paid here are covered by Krimsy
            Protection.
            {remaining <= COUNT_SHOWN_WITHIN ? (
              <span className="tabular-nums">
                {' '}
                {remaining} characters left.
              </span>
            ) : null}
          </span>
        </p>
        <FormAlert message={form.formError} />
        <div
          {...fieldNameProps(BODY_FIELD)}
          data-invalid={hasError}
          className="flex items-end gap-2"
        >
          <label htmlFor={id} className="sr-only">
            Message to {otherPartyName}
          </label>
          <Textarea
            id={id}
            name={BODY_FIELD}
            rows={1}
            value={form.values.body}
            onChange={(event) => form.setValue(BODY_FIELD, event.target.value)}
            onKeyDown={submitOnShortcut}
            readOnly={form.isSubmitting}
            required
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder={`Message ${otherPartyName}`}
            aria-invalid={hasError}
            aria-describedby={hasError ? errorId : noteId}
            className="max-h-40 min-h-12 resize-none py-3"
          />
          <Button type="submit" size="lg" disabled={form.isSubmitting}>
            {form.isSubmitting ? 'Sending…' : 'Send'}
          </Button>
        </div>
        {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
      </div>
    </form>
  )
}
