import { View } from 'react-native'
import { HAIRLINE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export function Separator() {
  const theme = useTheme()
  return <View style={{ height: HAIRLINE, backgroundColor: theme.border }} />
}
