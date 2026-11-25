import { useId } from 'react'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'
import { fieldNameProps } from '#/lib/forms/focus-field'

export interface Choice {
  value: string
  label: string
  description?: string
}

interface ChoiceFieldProps {
  legend: string
  name: string
  choices: readonly Choice[]
  value: string
  onChange: (value: string) => void
  disabled: boolean
  error?: string
}

export function ChoiceField({
  legend,
  name,
  choices,
  value,
  onChange,
  disabled,
  error,
}: ChoiceFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hasError = error !== undefined

  return (
    <FieldSet data-invalid={hasError} {...fieldNameProps(name)}>
      <FieldLegend variant="label">{legend}</FieldLegend>
      <RadioGroup
        name={name}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        required
        aria-invalid={hasError}
        aria-describedby={hasError ? errorId : undefined}
        className="gap-1"
      >
        {choices.map((choice, index) => (
          <Field
            key={choice.value}
            orientation="horizontal"
            className="min-h-9 gap-3"
          >
            <RadioGroupItem
              id={`${id}-${index}`}
              value={choice.value}
              aria-describedby={
                choice.description === undefined
                  ? undefined
                  : `${id}-${index}-description`
              }
              className="size-5 bg-card"
            />
            <FieldContent className="py-2">
              <FieldLabel htmlFor={`${id}-${index}`} className="font-normal">
                {choice.label}
              </FieldLabel>
              {choice.description === undefined ? null : (
                <FieldDescription id={`${id}-${index}-description`}>
                  {choice.description}
                </FieldDescription>
              )}
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </FieldSet>
  )
}
