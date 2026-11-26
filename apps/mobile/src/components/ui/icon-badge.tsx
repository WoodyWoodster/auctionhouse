import { View } from 'react-native'
import { AVATAR_SIZE, ICON_SIZE, RADIUS } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { Icon, type IconName } from './icon'

export const ICON_BADGE_TONE = { primary: 'primary', tag: 'tag' } as const
export type IconBadgeTone = keyof typeof ICON_BADGE_TONE

interface IconBadgeProps {
  icon: IconName
  tone?: IconBadgeTone
}

export function IconBadge({ icon, tone = ICON_BADGE_TONE.primary }: IconBadgeProps) {
  const theme = useTheme()
  const isTag = tone === ICON_BADGE_TONE.tag
  return (
    <View
      style={{
        width: AVATAR_SIZE.md,
        height: AVATAR_SIZE.md,
        borderRadius: RADIUS.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isTag ? theme.tagSoft : theme.primarySoft,
      }}
    >
      <Icon
        name={icon}
        size={ICON_SIZE.lg}
        color={isTag ? theme.tagSoftForeground : theme.primary}
      />
    </View>
  )
}
