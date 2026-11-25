import { type FormEvent, useState } from 'react'
import { focusNamedField } from './focus-field'

export type FieldValidator = (value: string) => string | null

type Values<Field extends string> = Record<Field, string>
type CrossFieldValidator<Field extends string> = (
  value: string,
  values: Values<Field>,
) => string | null
type Errors<Field extends string> = Partial<Record<Field, string>>

interface FormOptions<Field extends string> {
  initialValues: Values<Field>
  validators: Record<Field, CrossFieldValidator<Field>>
  validateExtra?: () => string | null
  submit: (values: Values<Field>) => Promise<string | null>
  onSuccess: () => Promise<void> | void
}

function fieldNames<Field extends string>(values: Values<Field>): Field[] {
  return Object.keys(values).filter(
    (key): key is Field => key in values,
  )
}

export function useForm<Field extends string>({
  initialValues,
  validators,
  validateExtra,
  submit,
  onSuccess,
}: FormOptions<Field>) {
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
      const message = validators[field](values[field], values)
      if (message !== null) {
        found[field] = message
      }
    }
    return found
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const firstInvalidExtra = validateExtra?.() ?? null
    const found = validate()
    setErrors(found)
    setFormError(null)
    const firstInvalid =
      firstInvalidExtra ??
      fieldNames(values).find((field) => found[field] !== undefined)
    if (firstInvalid !== undefined) {
      focusNamedField(form, firstInvalid)
      return
    }
    setIsSubmitting(true)
    const failure = await submit(values)
    if (failure !== null) {
      setFormError(failure)
      setIsSubmitting(false)
      return
    }
    await onSuccess()
    setValues(initialValues)
    setIsSubmitting(false)
  }

  return { values, errors, formError, isSubmitting, setValue, handleSubmit }
}
