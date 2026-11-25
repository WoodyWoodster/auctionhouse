export const PALETTE = {
  light: {
    background: '#f1f2ee',
    foreground: '#221c24',
    card: '#fafaf7',
    primary: '#56284b',
    primaryForeground: '#fbf6fa',
    secondary: '#e2e5dc',
    muted: '#e6e8e1',
    mutedForeground: '#5a565d',
    destructive: '#a3261f',
    border: '#d3d6cc',
    input: '#8b9084',
    tag: '#e2a72e',
    tagForeground: '#2a1f0a',
  },
  dark: {
    background: '#1a161c',
    foreground: '#ede9ec',
    card: '#231e26',
    primary: '#e0b3d5',
    primaryForeground: '#2b1226',
    secondary: '#2c2630',
    muted: '#2c2630',
    mutedForeground: '#b0a8b3',
    destructive: '#ff9585',
    border: '#3a333f',
    input: '#736a79',
    tag: '#e2a72e',
    tagForeground: '#2a1f0a',
  },
} as const

export type ColorSchemeName = keyof typeof PALETTE
export type Theme = { readonly [Key in keyof (typeof PALETTE)['light']]: string }

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
export const RADIUS = { sm: 6, md: 10, lg: 14 } as const
export const FONT_SIZE = {
  caption: 13,
  body: 16,
  lead: 18,
  title: 22,
  display: 28,
} as const
export const MIN_TOUCH_TARGET = 44
