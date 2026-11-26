const SHADOW = {
  light: { rgb: '14, 18, 24', key: 0.06, overlay: 0.12, dialog: 0.16 },
  dark: { rgb: '0, 0, 0', key: 0.4, overlay: 0.4, dialog: 0.4 },
} as const

type ShadowSpec = (typeof SHADOW)[keyof typeof SHADOW]

function shadowsFor({ rgb, key, overlay, dialog }: ShadowSpec) {
  return {
    shadowOverlay: `0 2px 4px rgba(${rgb}, ${key}), 0 8px 24px -4px rgba(${rgb}, ${overlay})`,
    shadowDialog: `0 4px 8px rgba(${rgb}, ${key}), 0 24px 48px -12px rgba(${rgb}, ${dialog})`,
    shadowStickyBar: `0 -4px 12px rgba(${rgb}, ${key})`,
  }
}

export const PALETTE = {
  light: {
    background: '#ffffff',
    surface: '#f7f8fa',
    raised: '#ffffff',
    card: '#ffffff',
    foreground: '#191e27',
    mutedForeground: '#58606d',
    subtle: '#687180',
    primary: '#191e27',
    primaryPressed: '#2a303a',
    primaryForeground: '#ffffff',
    secondary: '#eef0f3',
    mat: '#eef0f3',
    matForeground: '#a0a7b4',
    matOverlay: 'rgba(25, 30, 39, 0.04)',
    border: '#e1e4e9',
    borderStrong: '#cbd0d8',
    controlBorder: '#858e9c',
    ring: '#1b5fc1',
    brand: '#a8123e',
    brandPressed: '#8a0e32',
    brandForeground: '#ffffff',
    brandSoft: '#fbedf1',
    brandText: '#a8123e',
    success: '#0b7a4b',
    warning: '#a85b00',
    destructive: '#c4320a',
    info: '#1b5fc1',
    star: '#e8a317',
    ...shadowsFor(SHADOW.light),
  },
  dark: {
    background: '#0e1218',
    surface: '#151a22',
    raised: '#1d232d',
    card: '#151a22',
    foreground: '#f3f5f8',
    mutedForeground: '#b3bac5',
    subtle: '#8f97a4',
    primary: '#f3f5f8',
    primaryPressed: '#e1e4e9',
    primaryForeground: '#0e1218',
    secondary: '#1d232d',
    mat: '#1d232d',
    matForeground: '#687180',
    matOverlay: 'rgba(243, 245, 248, 0.04)',
    border: '#2a303a',
    borderStrong: '#414854',
    controlBorder: '#687180',
    ring: '#7fb2ff',
    brand: '#c92458',
    brandPressed: '#b01c4b',
    brandForeground: '#ffffff',
    brandSoft: '#3a0f1c',
    brandText: '#ff8fab',
    success: '#3fcf8e',
    warning: '#f5b14c',
    destructive: '#ff8a65',
    info: '#7fb2ff',
    star: '#f2b84b',
    ...shadowsFor(SHADOW.dark),
  },
} as const

export type ColorSchemeName = keyof typeof PALETTE
export type Theme = { readonly [Key in keyof (typeof PALETTE)['light']]: string }

export const SPACE = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const

export const LAYOUT = {
  gutter: SPACE.lg,
  sectionGap: SPACE.xxl,
  panelPadding: SPACE.lg,
  gridColumnGap: SPACE.md,
  gridRowGap: SPACE.xl,
} as const

export const RADIUS = { sm: 4, md: 6, lg: 8, xl: 12, full: 999 } as const

export const FONT_WEIGHT = {
  regular: 'regular',
  medium: 'medium',
  semibold: 'semibold',
} as const
export type FontWeightName = keyof typeof FONT_WEIGHT

export const FONT_FAMILY = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
} as const satisfies Record<FontWeightName, string>
export type FontFamilyName = (typeof FONT_FAMILY)[FontWeightName]

interface TypeSpec {
  fontSize: number
  lineHeight: number
  letterSpacing: number
  weight: FontWeightName
}

const { regular, medium, semibold } = FONT_WEIGHT

export const TYPE = {
  display: { fontSize: 32, lineHeight: 36, letterSpacing: -0.8, weight: semibold },
  titleXl: { fontSize: 24, lineHeight: 30, letterSpacing: -0.48, weight: semibold },
  titleLg: { fontSize: 20, lineHeight: 26, letterSpacing: -0.3, weight: semibold },
  titleMd: { fontSize: 18, lineHeight: 26, letterSpacing: -0.18, weight: semibold },
  titleSm: { fontSize: 16, lineHeight: 24, letterSpacing: 0, weight: semibold },
  bodyLg: { fontSize: 18, lineHeight: 28, letterSpacing: 0, weight: regular },
  body: { fontSize: 16, lineHeight: 24, letterSpacing: 0, weight: regular },
  ui: { fontSize: 14, lineHeight: 20, letterSpacing: 0, weight: regular },
  small: { fontSize: 13, lineHeight: 18, letterSpacing: 0, weight: regular },
  caption: { fontSize: 12, lineHeight: 16, letterSpacing: 0.12, weight: medium },
  priceLg: { fontSize: 28, lineHeight: 32, letterSpacing: -0.28, weight: semibold },
  priceMd: { fontSize: 18, lineHeight: 26, letterSpacing: 0, weight: semibold },
  price: { fontSize: 16, lineHeight: 20, letterSpacing: 0, weight: semibold },
} as const satisfies Record<string, TypeSpec>
export type TypeName = keyof typeof TYPE

export const MIN_TOUCH_TARGET = 44
export const CONTROL_HEIGHT = { md: 40, lg: 48 } as const
export const ICON_SIZE = { sm: 16, md: 20, lg: 24, xl: 32 } as const
export const AVATAR_SIZE = { sm: 24, md: 40, lg: 56 } as const
export const THUMBNAIL_SIZE = { sm: 40, md: 64, lg: 88 } as const
export const PHOTO_ASPECT_RATIO = 1
export const HAIRLINE = 1
export const FOCUS_BORDER = 2
export const PRESSED_OPACITY = 0.7
export const DISABLED_OPACITY = 0.5
