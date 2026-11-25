import { useId } from 'react'
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#/components/ui/field'
import { RadioGroup, RadioGroupItem } from '#/components/ui/radio-group'

export interface Choice {
  value: string
  label: string
}

interface ChoiceFieldProps {
  legend: string
  name: string
  choices: readonly Choice[]
  value: string
  onChange: (value: string) => void
  disabled: boolean
}

export function ChoiceField({
  legend,
  name,
  choices,
  value,
  onChange,
  disabled,
}: ChoiceFieldProps) {
  const id = useId()

  return (
    <FieldSet>
      <FieldLegend variant="label">{legend}</FieldLegend>
      <RadioGroup
        name={name}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        className="gap-1"
      >
        {choices.map((choice) => (
          <Field
            key={choice.value}
            orientation="horizontal"
            className="min-h-9 gap-3"
          >
            <RadioGroupItem
              id={`${id}-${choice.value}`}
              value={choice.value}
              className="size-5 bg-card"
            />
            <FieldLabel
              htmlFor={`${id}-${choice.value}`}
              className="py-2 font-normal"
            >
              {choice.label}
            </FieldLabel>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  )
}
