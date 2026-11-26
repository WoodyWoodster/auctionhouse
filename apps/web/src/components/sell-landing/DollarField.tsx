import { useId } from 'react'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'

interface DollarFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
}

export function DollarField({ label, name, value, onChange }: DollarFieldProps) {
  const id = useId()

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-base text-muted-foreground"
        >
          $
        </span>
        <Input
          id={id}
          name={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="pl-7 tabular-nums"
        />
      </div>
    </div>
  )
}
