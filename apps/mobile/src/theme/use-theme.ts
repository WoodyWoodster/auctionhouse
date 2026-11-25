import { useColorScheme } from 'react-native'
import { PALETTE, type Theme } from './tokens'

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? PALETTE.dark : PALETTE.light
}
