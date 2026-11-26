import { SymbolView } from 'expo-symbols'
import type { ColorValue } from 'react-native'
import { ICON_SIZE } from '@/theme/tokens'

export const ICON = {
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  arrow: { ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' },
  filter: { ios: 'slider.horizontal.3', android: 'tune', web: 'tune' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  star: { ios: 'star.fill', android: 'star', web: 'star' },
  warning: {
    ios: 'exclamationmark.triangle.fill',
    android: 'warning',
    web: 'warning',
  },
  info: { ios: 'info.circle.fill', android: 'info', web: 'info' },
  external: { ios: 'arrow.up.right.square', android: 'open_in_new', web: 'open_in_new' },
  photo: { ios: 'photo', android: 'image', web: 'image' },
  send: { ios: 'paperplane.fill', android: 'send', web: 'send' },
  lock: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  protection: {
    ios: 'checkmark.shield',
    android: 'verified_user',
    web: 'verified_user',
  },
  delivered: { ios: 'shippingbox.fill', android: 'package_2', web: 'package_2' },
  truck: { ios: 'truck.box', android: 'local_shipping', web: 'local_shipping' },
  support: { ios: 'lifepreserver', android: 'support', web: 'support' },
  cart: { ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' },
  bag: { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' },
  store: { ios: 'storefront', android: 'storefront', web: 'storefront' },
  message: { ios: 'bubble.left', android: 'chat', web: 'chat' },
  person: { ios: 'person.fill', android: 'person', web: 'person' },
  tag: { ios: 'tag', android: 'sell', web: 'sell' },
  handmade: { ios: 'scissors', android: 'content_cut', web: 'content_cut' },
  fashion: { ios: 'tshirt', android: 'apparel', web: 'apparel' },
  music: { ios: 'guitars', android: 'music_note', web: 'music_note' },
} as const
export type IconName = keyof typeof ICON

interface IconProps {
  name: IconName
  color: ColorValue
  size?: number
}

export function Icon({ name, color, size = ICON_SIZE.md }: IconProps) {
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
