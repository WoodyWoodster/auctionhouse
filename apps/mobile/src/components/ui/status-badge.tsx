import { View } from 'react-native'
import { HAIRLINE, RADIUS, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'

const ACTION_PREFIX = 'Action needed: '

interface StatusBadgeProps {
  label: string
  needsAction?: boolean
  highlighted?: boolean
}

export function StatusBadge({
  label,
  needsAction = false,
  highlighted = false,
}: StatusBadgeProps) {
  const theme = useTheme()
  const isMarked = needsAction || highlighted
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: SPACE.md,
        paddingVertical: SPACE.xs,
        borderRadius: RADIUS.pill,
        borderWidth: HAIRLINE,
        borderColor: isMarked ? theme.tag : theme.borderStrong,
        backgroundColor: isMarked ? theme.tag : theme.card,
      }}
    >
      <AppText
        variant="small"
        weight="semibold"
        tone={isMarked ? 'onTag' : 'default'}
      >
        {needsAction ? `${ACTION_PREFIX}${label}` : label}
      </AppText>
    </View>
  )
}
