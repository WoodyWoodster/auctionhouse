import { useRouter } from '@tanstack/react-router'
import { type FormEvent, useState } from 'react'
import { ROUTES } from '#/lib/site'
import {
  AUTH_MESSAGE,
  type AuthFailure,
  describeAuthFailure,
} from './errors'
import type { FieldValidator } from './validation'

type Values<Field extends string> = Record<Field, string>
type Errors<Field extends string> = Partial<Record<Field, string>>

interface AuthFormOptions<Field extends string> {
  initialValues: Values<Field>
  validators: Record<Field, FieldValidator>
  submit: (values: Values<Field>) => Promise<{ error: AuthFailure | null }>
}

function fieldNames<Field extends string>(values: Values<Field>): Field[] {
  return Object.keys(values).filter(
    (key): key is Field => key in values,
  )
}

function focusField(form: HTMLFormElement, name: string) {
  const element = form.elements.namedItem(name)
  if (element instanceof HTMLInputElement) {
    element.focus()
  }
}

export function useAuthForm<Field extends string>({
  initialValues,
  validators,
  submit,
}: AuthFormOptions<Field>) {
  const router = useRouter()
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState<Errors<Field>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function setValue(field: Field, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  function validate(): Errors<Field> {
    const found: Errors<Field> = {}
    for (const field of fieldNames(values)) {
      const message = validators[field](values[field])
      if (message !== null) {
        found[field] = message
      }
    }
    return found
  }

  async function send(): Promise<string | null> {
    try {
      const { error } = await submit(values)
      return error === null ? null : describeAuthFailure(error)
    } catch {
      return AUTH_MESSAGE.network
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const found = validate()
    setErrors(found)
    setFormError(null)
    const firstInvalid = fieldNames(values).find(
      (field) => found[field] !== undefined,
    )
    if (firstInvalid !== undefined) {
      focusField(form, firstInvalid)
      return
    }
    setIsSubmitting(true)
    const failure = await send()
    if (failure !== null) {
      setFormError(failure)
      setIsSubmitting(false)
      return
    }
    await router.invalidate()
    await router.navigate({ to: ROUTES.home })
  }

  return { values, errors, formError, isSubmitting, setValue, handleSubmit }
}
