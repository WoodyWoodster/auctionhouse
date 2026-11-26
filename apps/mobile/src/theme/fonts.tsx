import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold'
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold'
import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular'
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium'
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold'
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold'
import { useFonts } from 'expo-font'
import { createContext, type ReactNode, use } from 'react'
import type { TextStyle } from 'react-native'
import { FONT_FAMILY, type FontFamilyName } from './tokens'

const FONT_SOURCES: Record<FontFamilyName, number> = {
  [FONT_FAMILY.body]: Figtree_400Regular,
  [FONT_FAMILY.bodyMedium]: Figtree_500Medium,
  [FONT_FAMILY.bodySemibold]: Figtree_600SemiBold,
  [FONT_FAMILY.bodyBold]: Figtree_700Bold,
  [FONT_FAMILY.display]: BricolageGrotesque_700Bold,
  [FONT_FAMILY.displayHeavy]: BricolageGrotesque_800ExtraBold,
}

export const FONT_WEIGHT = {
  regular: 'regular',
  medium: 'medium',
  semibold: 'semibold',
  bold: 'bold',
  display: 'display',
  displayHeavy: 'displayHeavy',
} as const
export type FontWeightName = keyof typeof FONT_WEIGHT

const BRAND_FACE: Record<FontWeightName, FontFamilyName> = {
  regular: FONT_FAMILY.body,
  medium: FONT_FAMILY.bodyMedium,
  semibold: FONT_FAMILY.bodySemibold,
  bold: FONT_FAMILY.bodyBold,
  display: FONT_FAMILY.display,
  displayHeavy: FONT_FAMILY.displayHeavy,
}

const SYSTEM_WEIGHT: Record<FontWeightName, NonNullable<TextStyle['fontWeight']>> = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  display: '700',
  displayHeavy: '800',
}

const FontsLoadedContext = createContext(false)

export function FontProvider({ children }: { children: ReactNode }) {
  const [isLoaded] = useFonts(FONT_SOURCES)
  return <FontsLoadedContext value={isLoaded}>{children}</FontsLoadedContext>
}

export type Typeface = (weight: FontWeightName) => TextStyle

function brandTypeface(weight: FontWeightName): TextStyle {
  return { fontFamily: BRAND_FACE[weight] }
}

function systemTypeface(weight: FontWeightName): TextStyle {
  return { fontWeight: SYSTEM_WEIGHT[weight] }
}

export function useTypeface(): Typeface {
  return use(FontsLoadedContext) ? brandTypeface : systemTypeface
}
