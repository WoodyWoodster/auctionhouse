import { type FormEvent, useState } from 'react'

export type FieldValidator = (value: string) => string | null

type Values<Field extends string> = Record<Field, string>
type Errors<Field extends string> = Partial<Record<Field, string>>

interface FormOptions<Field extends string> {
  initialValues: Values<Field>
  validators: Record<Field, FieldValidator>
  submit: (values: Values<Field>) => Promise<string | null>
  onSuccess: () => Promise<void> | void
}

function fieldNames<Field extends string>(values: Values<Field>): Field[] {
  return Object.keys(values).filter(
    (key): key is Field => key in values,
  )
}

function focusField(form: HTMLFormElement, name: string) {
  const element = form.elements.namedItem(name)
  if (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  ) {
    element.focus()
  }
}

export function useForm<Field extends string>({
  initialValues,
  validators,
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
      const message = validators[field](values[field])
      if (message !== null) {
        found[field] = message
      }
    }
    return found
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
