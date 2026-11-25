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
import { cn } from '#/lib/utils'

export const CHOICE_LAYOUT = { list: 'list', cards: 'cards' } as const
type ChoiceLayout = (typeof CHOICE_LAYOUT)[keyof typeof CHOICE_LAYOUT]

const CARD_LABEL_CLASS =
  'cursor-pointer rounded-xl border-border-strong bg-card font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft'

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
  layout?: ChoiceLayout
}

export function ChoiceField({
  legend,
  name,
  choices,
  value,
  onChange,
  disabled,
  error,
  layout = CHOICE_LAYOUT.list,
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
        className={cn(layout === CHOICE_LAYOUT.cards ? 'gap-2.5' : 'gap-1')}
      >
        {choices.map((choice, index) => {
          const itemId = `${id}-${index}`
          const descriptionId =
            choice.description === undefined ? undefined : `${itemId}-description`
          const radio = (
            <RadioGroupItem
              id={itemId}
              value={choice.value}
              aria-describedby={descriptionId}
              className="size-5 bg-card"
            />
          )
          const description =
            choice.description === undefined ? null : (
              <FieldDescription id={descriptionId}>
                {choice.description}
              </FieldDescription>
            )
          return layout === CHOICE_LAYOUT.cards ? (
            <FieldLabel
              key={choice.value}
              htmlFor={itemId}
              className={CARD_LABEL_CLASS}
            >
              <Field orientation="horizontal" className="min-h-12 gap-3 p-3.5!">
                {radio}
                <FieldContent>
                  <span className="font-semibold">{choice.label}</span>
                  {description}
                </FieldContent>
              </Field>
            </FieldLabel>
          ) : (
            <Field
              key={choice.value}
              orientation="horizontal"
              className="min-h-9 gap-3"
            >
              {radio}
              <FieldContent className="py-2">
                <FieldLabel htmlFor={itemId} className="font-normal">
                  {choice.label}
                </FieldLabel>
                {description}
              </FieldContent>
            </Field>
          )
        })}
      </RadioGroup>
      {hasError ? <FieldError id={errorId}>{error}</FieldError> : null}
    </FieldSet>
  )
}
