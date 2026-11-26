import { CheckIcon } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { useEffect, useState } from 'react'
import {
  applyThemePreference,
  readThemePreference,
  THEME_PREFERENCE,
  type ThemePreference,
} from '#/lib/theme'
import { MENU_ITEM_CLASS, MENU_LABEL_CLASS } from './menu-styles'

const APPEARANCE_OPTIONS: readonly {
  value: ThemePreference
  label: string
}[] = [
  { value: THEME_PREFERENCE.light, label: 'Light' },
  { value: THEME_PREFERENCE.dark, label: 'Dark' },
  { value: THEME_PREFERENCE.system, label: 'System' },
]

export function AppearanceMenuItems() {
  const [preference, setPreference] = useState<ThemePreference>(
    THEME_PREFERENCE.light,
  )

  useEffect(() => {
    setPreference(readThemePreference())
  }, [])

  function choose(value: string) {
    const next = APPEARANCE_OPTIONS.find((option) => option.value === value)
    if (next === undefined) {
      return
    }
    applyThemePreference(next.value)
    setPreference(next.value)
  }

  return (
    <>
      <DropdownMenu.Label className={MENU_LABEL_CLASS}>
        Appearance
      </DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={preference} onValueChange={choose}>
        {APPEARANCE_OPTIONS.map((option) => (
          <DropdownMenu.RadioItem
            key={option.value}
            value={option.value}
            onSelect={(event) => event.preventDefault()}
            className={MENU_ITEM_CLASS}
          >
            {option.label}
            <DropdownMenu.ItemIndicator className="ml-auto">
              <CheckIcon aria-hidden="true" />
            </DropdownMenu.ItemIndicator>
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </>
  )
}
