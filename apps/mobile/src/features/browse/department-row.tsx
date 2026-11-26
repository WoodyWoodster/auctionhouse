import { describeTotal } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import {
  CONTROL_HEIGHT,
  HAIRLINE,
  ICON_SIZE,
  PRESSED_OPACITY,
  SPACE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import type { DepartmentOption } from './browse-facets'

export function departmentLabel({ name, count }: DepartmentOption): string {
  return count === null ? name : `${name}, ${describeTotal(count)}`
}

interface DepartmentRowProps {
  option: DepartmentOption
  pressed: boolean
}

export function DepartmentRow({ option, pressed }: DepartmentRowProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        minHeight: CONTROL_HEIGHT.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACE.md,
        borderBottomWidth: HAIRLINE,
        borderBottomColor: theme.border,
        opacity: pressed ? PRESSED_OPACITY : 1,
      }}
    >
      <AppText style={{ flex: 1 }}>{option.name}</AppText>
      {option.count === null ? null : (
        <AppText variant="small" tone="muted" tabular>
          {option.count}
        </AppText>
      )}
      <Icon name="chevron" size={ICON_SIZE.sm} color={theme.subtle} />
    </View>
  )
}
