import { type Href, Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import {
  ICON_SIZE,
  MIN_TOUCH_TARGET,
  PRESSED_OPACITY,
  SPACE,
  TYPE,
} from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const HIT_SLOP = (MIN_TOUCH_TARGET - TYPE.titleMd.lineHeight) / 2

interface SectionHeadingProps {
  title: string
  link?: { label: string; href: Href }
}

export function SectionHeading({ title, link }: SectionHeadingProps) {
  const theme = useTheme()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: SPACE.lg,
      }}
    >
      <AppText variant="titleMd">{title}</AppText>
      {link === undefined ? null : (
        <Link href={link.href} asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${link.label}, ${title}`}
            hitSlop={{ top: HIT_SLOP, bottom: HIT_SLOP }}
          >
            {({ pressed }) => (
              <View
                style={{
                  minHeight: TYPE.titleMd.lineHeight,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: SPACE.xs,
                  opacity: pressed ? PRESSED_OPACITY : 1,
                }}
              >
                <AppText variant="ui" weight="medium">
                  {link.label}
                </AppText>
                <Icon name="arrow" color={theme.foreground} size={ICON_SIZE.sm} />
              </View>
            )}
          </Pressable>
        </Link>
      )}
    </View>
  )
}
