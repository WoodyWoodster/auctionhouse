import { View } from 'react-native'
import { RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

const ACTION_PREFIX = 'Action needed: '

interface StatusBadgeProps {
  label: string
  needsAction?: boolean
}

export function StatusBadge({ label, needsAction = false }: StatusBadgeProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: SPACE.sm,
        paddingVertical: SPACE.xs,
        borderRadius: RADIUS.sm,
        borderCurve: 'continuous',
        borderWidth: 1,
        borderColor: needsAction ? theme.tag : theme.border,
        backgroundColor: needsAction ? theme.tag : theme.secondary,
      }}
    >
      <AppText
        variant="caption"
        style={{
          fontWeight: '600',
          color: needsAction ? theme.tagForeground : theme.foreground,
        }}
      >
        {needsAction ? `${ACTION_PREFIX}${label}` : label}
      </AppText>
    </View>
  )
}
