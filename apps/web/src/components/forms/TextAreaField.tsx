import { useId } from 'react'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Textarea } from '#/components/ui/textarea'
import { fieldNameProps } from '#/lib/forms/focus-field'

interface TextAreaFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error: string | undefined
  maxLength: number
  hint?: string
  required?: boolean
  readOnly?: boolean
}

export function TextAreaField({
  label,
  name,
  value,
  onChange,
  disabled,
  error,
  maxLength,
  hint,
  required = true,
  readOnly = false,
}: TextAreaFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const hasError = error !== undefined
  const hasHint = hint !== undefined && !hasError
  const describedBy = hasError ? errorId : hasHint ? hintId : undefined

  return (
    <Field data-invalid={hasError} {...fieldNameProps(name)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        maxLength={maxLength}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className="min-h-32 bg-card px-3"
      />
      {hasHint ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  )
}
