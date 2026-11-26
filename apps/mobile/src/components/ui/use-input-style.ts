import type { TextStyle } from 'react-native'
import { useTypeface } from '@/theme/fonts'
import { CONTROL_HEIGHT, FONT_SIZE, HAIRLINE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const FOCUS_BORDER = 2

interface InputState {
  isFocused: boolean
  hasError?: boolean
}

export function useInputStyle({ isFocused, hasError = false }: InputState): TextStyle {
  const theme = useTheme()
  const typeface = useTypeface()
  const borderColor = hasError
    ? theme.destructive
    : isFocused
      ? theme.primary
      : theme.input
  const borderWidth = isFocused ? FOCUS_BORDER : HAIRLINE
  return {
    ...typeface('regular'),
    minHeight: CONTROL_HEIGHT.lg,
    paddingHorizontal: SPACE.lg - borderWidth,
    paddingVertical: SPACE.md - borderWidth,
    fontSize: FONT_SIZE.body,
    color: theme.foreground,
    backgroundColor: theme.card,
    borderWidth,
    borderColor,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
  }
}
