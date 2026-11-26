import { FACET_TEXT_BUTTON_CLASS } from './filter-styles'

interface ExpandToggleProps {
  isExpanded: boolean
  total: number
  controls: string
  onToggle: () => void
}

export function ExpandToggle({
  isExpanded,
  total,
  controls,
  onToggle,
}: ExpandToggleProps) {
  return (
    <button
      type="button"
      aria-expanded={isExpanded}
      aria-controls={controls}
      onClick={onToggle}
      className={FACET_TEXT_BUTTON_CLASS}
    >
      {isExpanded ? 'Show fewer' : `Show all ${total}`}
    </button>
  )
}
