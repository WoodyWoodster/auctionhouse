import {
  type HTMLAttributes,
  type HTMLInputTypeAttribute,
  useId,
} from 'react'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { cn } from '#/lib/utils'

type InputMode = HTMLAttributes<HTMLInputElement>['inputMode']

const NUMERIC_INPUT_MODES: readonly InputMode[] = ['decimal', 'numeric']

interface TextFieldProps {
  label: string
  name: string
  type: HTMLInputTypeAttribute
  autoComplete: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error: string | undefined
  hint?: string
  inputMode?: InputMode
}

export function TextField({
  label,
  name,
  type,
  autoComplete,
  value,
  onChange,
  disabled,
  error,
  hint,
  inputMode,
}: TextFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const hasError = error !== undefined
  const hasHint = hint !== undefined && !hasError
  const describedBy = hasError ? errorId : hasHint ? hintId : undefined

  return (
    <Field data-invalid={hasError}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={cn(
          'h-11 bg-card px-3',
          NUMERIC_INPUT_MODES.includes(inputMode) && 'tabular-nums',
        )}
      />
      {hasHint ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {hasError ? (
        <FieldError id={errorId}>{error}</FieldError>
      ) : null}
    </Field>
  )
}
