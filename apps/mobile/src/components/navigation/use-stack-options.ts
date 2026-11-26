import { useTypeface } from '@/theme/fonts'
import { FONT_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function useStackOptions() {
  const theme = useTheme()
  const typeface = useTypeface()
  return {
    headerStyle: { backgroundColor: theme.background },
    headerTintColor: theme.primary,
    headerTitleStyle: {
      ...typeface('display'),
      fontSize: FONT_SIZE.lead,
      color: theme.foreground,
    },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: theme.background },
  } as const
}
