const FIELD_NAME_ATTRIBUTE = 'data-field-name'
const CHECKED_RADIO = '[role="radio"][aria-checked="true"]'
const FOCUSABLE =
  'select, textarea, input:not([type="hidden"]):not([aria-hidden="true"]), [role="radio"], [role="checkbox"]'

export function fieldNameProps(name: string) {
  return { [FIELD_NAME_ATTRIBUTE]: name }
}

export function focusNamedField(form: HTMLFormElement, name: string) {
  const field = [...form.querySelectorAll(`[${FIELD_NAME_ATTRIBUTE}]`)].find(
    (candidate) => candidate.getAttribute(FIELD_NAME_ATTRIBUTE) === name,
  )
  const target =
    field?.querySelector(CHECKED_RADIO) ?? field?.querySelector(FOCUSABLE)
  if (target instanceof HTMLElement) {
    target.focus()
  }
}
