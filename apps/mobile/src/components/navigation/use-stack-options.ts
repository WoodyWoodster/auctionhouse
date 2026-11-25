import { useTheme } from '@/theme/use-theme'

export function useStackOptions() {
  const theme = useTheme()
  return {
    headerStyle: { backgroundColor: theme.background },
    headerTintColor: theme.primary,
    headerTitleStyle: { color: theme.foreground },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: theme.background },
  } as const
}
