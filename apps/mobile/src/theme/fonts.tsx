import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular'
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium'
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold'
import { useFonts } from 'expo-font'
import { createContext, type ReactNode, use } from 'react'
import type { TextStyle } from 'react-native'
import { FONT_FAMILY, type FontFamilyName, type FontWeightName } from './tokens'

const FONT_SOURCES: Record<FontFamilyName, number> = {
  [FONT_FAMILY.regular]: Inter_400Regular,
  [FONT_FAMILY.medium]: Inter_500Medium,
  [FONT_FAMILY.semibold]: Inter_600SemiBold,
}

const SYSTEM_WEIGHT: Record<FontWeightName, NonNullable<TextStyle['fontWeight']>> = {
  regular: '400',
  medium: '500',
  semibold: '600',
}

const FontsLoadedContext = createContext(false)

export function FontProvider({ children }: { children: ReactNode }) {
  const [isLoaded] = useFonts(FONT_SOURCES)
  return <FontsLoadedContext value={isLoaded}>{children}</FontsLoadedContext>
}

export type Typeface = (weight: FontWeightName) => TextStyle

function brandTypeface(weight: FontWeightName): TextStyle {
  return { fontFamily: FONT_FAMILY[weight] }
}

function systemTypeface(weight: FontWeightName): TextStyle {
  return { fontWeight: SYSTEM_WEIGHT[weight] }
}

export function useTypeface(): Typeface {
  return use(FontsLoadedContext) ? brandTypeface : systemTypeface
}
