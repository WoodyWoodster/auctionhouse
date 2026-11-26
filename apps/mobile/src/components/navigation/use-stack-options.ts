import { useTypeface } from '@/theme/fonts'
import { TYPE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function useStackOptions() {
  const theme = useTheme()
  const typeface = useTypeface()
  return {
    headerStyle: { backgroundColor: theme.background },
    headerTintColor: theme.foreground,
    headerTitleStyle: {
      ...typeface(TYPE.titleSm.weight),
      fontSize: TYPE.titleSm.fontSize,
      color: theme.foreground,
    },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: theme.background },
  } as const
}
