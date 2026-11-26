import type { ReactNode } from 'react'
import { View } from 'react-native'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { AppText } from './app-text'
import { Icon, type IconName } from './icon'

const ROW_MIN_HEIGHT = 56

interface ListRowProps {
  label: string
  detail?: string
  leading?: ReactNode
  trailingIcon?: IconName
}

export function ListRow({
  label,
  detail,
  leading,
  trailingIcon = 'chevron',
}: ListRowProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        minHeight: ROW_MIN_HEIGHT,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACE.md,
        paddingVertical: SPACE.sm,
      }}
    >
      {leading}
      <View style={{ flex: 1, gap: SPACE.xxs }}>
        <AppText variant="label">{label}</AppText>
        {detail === undefined ? null : (
          <AppText variant="small" tone="muted">
            {detail}
          </AppText>
        )}
      </View>
      <Icon name={trailingIcon} color={theme.mutedForeground} />
    </View>
  )
}
