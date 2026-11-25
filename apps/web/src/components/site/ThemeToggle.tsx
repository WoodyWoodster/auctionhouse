import { MoonIcon, SunIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '#/components/ui/button'
import { applyTheme, readTheme, THEME, type Theme } from '#/lib/theme'

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(THEME.light)

  useEffect(() => {
    setTheme(readTheme())
  }, [])

  function toggle() {
    const next = theme === THEME.dark ? THEME.light : THEME.dark
    applyTheme(next)
    setTheme(next)
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      aria-pressed={theme === THEME.dark}
      onClick={toggle}
      className="h-11 px-4"
    >
      {theme === THEME.dark ? (
        <MoonIcon aria-hidden="true" />
      ) : (
        <SunIcon aria-hidden="true" />
      )}
      Dark mode
    </Button>
  )
}
