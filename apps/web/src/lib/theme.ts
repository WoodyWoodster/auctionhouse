export const THEME = { light: 'light', dark: 'dark' } as const
export type Theme = (typeof THEME)[keyof typeof THEME]

export const THEME_PREFERENCE = { ...THEME, system: 'system' } as const
export type ThemePreference =
  (typeof THEME_PREFERENCE)[keyof typeof THEME_PREFERENCE]

export const THEME_ATTRIBUTE = 'data-theme'
export const THEME_STORAGE_KEY = 'krimsy-theme'
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)'

export const THEME_INIT_SCRIPT = `(function(){var q=matchMedia('${DARK_SCHEME_QUERY}'),r=document.documentElement;function a(){var p=null;try{p=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(p==='${THEME_PREFERENCE.dark}'||(p==='${THEME_PREFERENCE.system}'&&q.matches)){r.setAttribute('${THEME_ATTRIBUTE}','${THEME.dark}')}else{r.removeAttribute('${THEME_ATTRIBUTE}')}}a();q.addEventListener('change',a)})()`

function isThemePreference(value: string | null): value is ThemePreference {
  return (
    value === THEME_PREFERENCE.light ||
    value === THEME_PREFERENCE.dark ||
    value === THEME_PREFERENCE.system
  )
}

function resolveTheme(preference: ThemePreference): Theme {
  if (preference === THEME_PREFERENCE.system) {
    return window.matchMedia(DARK_SCHEME_QUERY).matches
      ? THEME.dark
      : THEME.light
  }
  return preference
}

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(stored) ? stored : THEME_PREFERENCE.light
  } catch {
    return THEME_PREFERENCE.light
  }
}

export function applyThemePreference(preference: ThemePreference) {
  if (resolveTheme(preference) === THEME.dark) {
    document.documentElement.setAttribute(THEME_ATTRIBUTE, THEME.dark)
  } else {
    document.documentElement.removeAttribute(THEME_ATTRIBUTE)
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference)
  } catch {
    return
  }
}
