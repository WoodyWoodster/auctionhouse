import { SymbolView } from 'expo-symbols'
import type { ColorValue } from 'react-native'

export const ICON = {
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  filter: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  star: { ios: 'star.fill', android: 'star', web: 'star' },
  warning: {
    ios: 'exclamationmark.triangle.fill',
    android: 'warning',
    web: 'warning',
  },
  external: { ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' },
  photo: { ios: 'photo', android: 'image', web: 'image' },
  send: { ios: 'paperplane.fill', android: 'send', web: 'send' },
} as const
export type IconName = keyof typeof ICON

const DEFAULT_SIZE = 20

interface IconProps {
  name: IconName
  color: ColorValue
  size?: number
}

export function Icon({ name, color, size = DEFAULT_SIZE }: IconProps) {
  return (
    <SymbolView
      name={ICON[name]}
      size={size}
      tintColor={color}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  )
}
