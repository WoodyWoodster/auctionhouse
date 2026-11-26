export interface KeyFigure {
  figure: string
  label: string
}

interface KeyFiguresProps {
  figures: readonly KeyFigure[]
  label: string
}

export function KeyFigures({ figures, label }: KeyFiguresProps) {
  return (
    <dl
      aria-label={label}
      className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4"
    >
      {figures.map((item) => (
        <div
          key={item.label}
          className="flex flex-col-reverse justify-end gap-1"
        >
          <dt className="type-small text-muted-foreground">{item.label}</dt>
          <dd className="type-title-lg tabular-nums">{item.figure}</dd>
        </div>
      ))}
    </dl>
  )
}
