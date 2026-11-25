export const THEME = { light: 'light', dark: 'dark' } as const
export type Theme = (typeof THEME)[keyof typeof THEME]

export const THEME_ATTRIBUTE = 'data-theme'
export const THEME_STORAGE_KEY = 'krimsy-theme'

export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='${THEME.dark}')document.documentElement.setAttribute('${THEME_ATTRIBUTE}','${THEME.dark}')}catch{}`

export function readTheme(): Theme {
  return document.documentElement.getAttribute(THEME_ATTRIBUTE) === THEME.dark
    ? THEME.dark
    : THEME.light
}

export function applyTheme(theme: Theme) {
  if (theme === THEME.dark) {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, THEME.dark)
  } else {
    document.documentElement.removeAttribute(THEME_ATTRIBUTE)
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    return
  }
}
