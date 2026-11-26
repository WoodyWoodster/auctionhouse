const SHADOW_RGB = { light: '22, 35, 58', dark: '0, 0, 0' } as const

function shadowsFor(rgb: string) {
  return {
    shadowControl: `0 1px 1px rgba(${rgb}, 0.04), 0 1px 2px rgba(${rgb}, 0.06)`,
    shadowCard: `0 1px 2px rgba(${rgb}, 0.05), 0 4px 12px -2px rgba(${rgb}, 0.07)`,
    shadowRaised: `0 -2px 4px rgba(${rgb}, 0.04), 0 -12px 32px -12px rgba(${rgb}, 0.18)`,
  }
}

export const PALETTE = {
  light: {
    background: '#ffffff',
    foreground: '#16233a',
    card: '#ffffff',
    primary: '#0a6c57',
    primaryPressed: '#075745',
    primaryForeground: '#ffffff',
    primarySoft: '#e6f3ef',
    secondary: '#eef1f4',
    muted: '#f4f6f8',
    mutedForeground: '#54617a',
    destructive: '#b42318',
    border: '#e2e6eb',
    borderStrong: '#cdd3db',
    input: '#7c8798',
    tag: '#f5b83d',
    tagForeground: '#3a2a05',
    tagSoft: '#fdf3dc',
    tagSoftForeground: '#3a2a05',
    ...shadowsFor(SHADOW_RGB.light),
  },
  dark: {
    background: '#0f1620',
    foreground: '#e9eef4',
    card: '#17202c',
    primary: '#4fd1ae',
    primaryPressed: '#6fdcbf',
    primaryForeground: '#05241c',
    primarySoft: '#14332d',
    secondary: '#1f2a38',
    muted: '#1b2532',
    mutedForeground: '#a6b2c3',
    destructive: '#ff9585',
    border: '#2a3645',
    borderStrong: '#3a4859',
    input: '#74839a',
    tag: '#f5b83d',
    tagForeground: '#3a2a05',
    tagSoft: '#3a2f14',
    tagSoftForeground: '#f5b83d',
    ...shadowsFor(SHADOW_RGB.dark),
  },
} as const

export type ColorSchemeName = keyof typeof PALETTE
export type Theme = { readonly [Key in keyof (typeof PALETTE)['light']]: string }

export const SPACE = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const
export const RADIUS = { sm: 6, md: 10, lg: 12, xl: 16, xxl: 20, pill: 999 } as const
export const FONT_SIZE = {
  caption: 13,
  small: 14,
  detail: 15,
  body: 16,
  lead: 18,
  heading: 20,
  title: 24,
  display: 30,
  price: 18,
  priceMedium: 24,
  priceLarge: 34,
} as const

export const FONT_FAMILY = {
  body: 'Figtree_400Regular',
  bodyMedium: 'Figtree_500Medium',
  bodySemibold: 'Figtree_600SemiBold',
  bodyBold: 'Figtree_700Bold',
  display: 'BricolageGrotesque_700Bold',
  displayHeavy: 'BricolageGrotesque_800ExtraBold',
} as const
export type FontFamilyName = (typeof FONT_FAMILY)[keyof typeof FONT_FAMILY]

export const MIN_TOUCH_TARGET = 44
export const CONTROL_HEIGHT = { md: MIN_TOUCH_TARGET, lg: 52 } as const
export const ICON_SIZE = { sm: 16, md: 20, lg: 24, xl: 32, hero: 48 } as const
export const AVATAR_SIZE = { md: 44, lg: 64 } as const
export const PHOTO_ASPECT_RATIO = 4 / 3
export const HAIRLINE = 1
export const PRESSED_OPACITY = 0.85
export const DISABLED_OPACITY = 0.5
