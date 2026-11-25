import { useId } from 'react'
import { Checkbox } from '#/components/ui/checkbox'
import { Field, FieldError, FieldLabel } from '#/components/ui/field'
import { fieldNameProps } from '#/lib/forms/focus-field'

interface CheckboxFieldProps {
  label: string
  name: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled: boolean
  error?: string
  required?: boolean
}

export function CheckboxField({
  label,
  name,
  checked,
  onChange,
  disabled,
  error,
  required = false,
}: CheckboxFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hasError = error !== undefined

  return (
    <div
      data-invalid={hasError}
      className="flex flex-col gap-2 data-[invalid=true]:text-destructive"
      {...fieldNameProps(name)}
    >
      <Field orientation="horizontal" className="min-h-9 items-start gap-3">
        <Checkbox
          id={id}
          name={name}
          checked={checked}
          onCheckedChange={(state) => onChange(state === true)}
          disabled={disabled}
          required={required}
          aria-invalid={hasError}
          aria-describedby={hasError ? errorId : undefined}
          className="mt-2 size-5 bg-card"
        />
        <FieldLabel htmlFor={id} className="py-2 font-normal">
          {label}
        </FieldLabel>
      </Field>
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  )
}
