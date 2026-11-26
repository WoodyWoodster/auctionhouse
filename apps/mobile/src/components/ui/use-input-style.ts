import type { TextStyle } from 'react-native'
import { useTypeface } from '@/theme/fonts'
import {
  CONTROL_HEIGHT,
  FOCUS_BORDER,
  HAIRLINE,
  RADIUS,
  SPACE,
  TYPE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

interface InputState {
  isFocused: boolean
  hasError?: boolean
}

export function useInputStyle({ isFocused, hasError = false }: InputState): TextStyle {
  const theme = useTheme()
  const typeface = useTypeface()
  const borderColor = isFocused
    ? theme.ring
    : hasError
      ? theme.destructive
      : theme.controlBorder
  const borderWidth = isFocused ? FOCUS_BORDER : HAIRLINE
  return {
    ...typeface(TYPE.body.weight),
    minHeight: CONTROL_HEIGHT.lg,
    paddingHorizontal: SPACE.md - borderWidth,
    paddingVertical: SPACE.md - borderWidth,
    fontSize: TYPE.body.fontSize,
    color: theme.foreground,
    backgroundColor: theme.background,
    borderWidth,
    borderColor,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
  }
}
