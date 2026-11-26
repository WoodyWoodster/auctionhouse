import { useId, useState } from 'react'
import { Button } from '#/components/ui/button'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '#/components/ui/field'
import { Input } from '#/components/ui/input'
import { fieldNameProps } from '#/lib/forms/focus-field'
import { cn } from '#/lib/utils'

export const AUTH_FIELD_TYPE = {
  text: 'text',
  email: 'email',
  password: 'password',
} as const
type AuthFieldType = (typeof AUTH_FIELD_TYPE)[keyof typeof AUTH_FIELD_TYPE]

interface AuthFieldProps {
  label: string
  name: string
  type: AuthFieldType
  autoComplete: string
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error: string | undefined
  hint?: string
}

export function AuthField({
  label,
  name,
  type,
  autoComplete,
  value,
  onChange,
  disabled,
  error,
  hint,
}: AuthFieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const [isRevealed, setIsRevealed] = useState(false)
  const isPassword = type === AUTH_FIELD_TYPE.password
  const hasError = error !== undefined
  const hasHint = hint !== undefined && !hasError
  const describedBy = hasError ? errorId : hasHint ? hintId : undefined

  return (
    <Field data-invalid={hasError} {...fieldNameProps(name)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={isPassword && isRevealed ? AUTH_FIELD_TYPE.text : type}
          autoComplete={autoComplete}
          autoCapitalize={type === AUTH_FIELD_TYPE.text ? undefined : 'none'}
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          required
          aria-invalid={hasError}
          aria-describedby={describedBy}
          className={cn('h-12', isPassword && 'pr-18')}
        />
        {isPassword ? (
          <span className="absolute inset-y-0 right-2 flex items-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={isRevealed}
              aria-controls={id}
              onClick={() => setIsRevealed((current) => !current)}
              disabled={disabled}
            >
              {isRevealed ? 'Hide' : 'Show'}
              <span className="sr-only"> password</span>
            </Button>
          </span>
        ) : null}
      </div>
      {hasHint ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </Field>
  )
}
