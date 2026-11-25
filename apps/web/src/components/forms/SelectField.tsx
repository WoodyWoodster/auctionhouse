import { type ReactNode, useId } from 'react'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { NativeSelect } from '#/components/ui/native-select'
import { fieldNameProps } from '#/lib/forms/focus-field'

interface SelectFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error?: string
  hint?: string
  required?: boolean
  children: ReactNode
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  disabled,
  error,
  hint,
  required = true,
  children,
}: SelectFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const hasError = error !== undefined
  const hasHint = hint !== undefined && !hasError
  const describedBy = hasError ? errorId : hasHint ? hintId : undefined

  return (
    <Field data-invalid={hasError} {...fieldNameProps(name)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={required}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className="w-full [&>select]:h-11 [&>select]:bg-card [&>select]:px-3 [&>select]:text-base md:[&>select]:text-sm"
      >
        {children}
      </NativeSelect>
      {hasHint ? <FieldDescription id={hintId}>{hint}</FieldDescription> : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  )
}
