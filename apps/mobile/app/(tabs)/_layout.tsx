import { unreadLabel } from '@auctionhouse/api-client'
import { NativeTabs } from 'expo-router/native-tabs'
import { useAccount } from '@/features/account/queries'
import { useCart } from '@/features/cart/queries'
import { useTheme } from '@/theme/use-theme'

const MAX_BADGE = 99

function badgeText(count: number): string {
  return count > MAX_BADGE ? `${MAX_BADGE}+` : String(count)
}

function cartLabel(count: number): string {
  if (count === 0) {
    return 'Cart'
  }
  return count === 1 ? 'Cart, 1 item' : `Cart, ${count} items`
}

export default function TabsLayout() {
  const theme = useTheme()
  const cartCount = useCart().data?.itemCount ?? 0
  const unreadCount = useAccount().data?.unreadConversations ?? 0

  return (
    <NativeTabs
      tintColor={theme.primary}
      iconColor={{ default: theme.mutedForeground, selected: theme.primary }}
      backgroundColor={theme.card}
      indicatorColor={theme.primarySoft}
      badgeBackgroundColor={theme.tag}
      badgeTextColor={theme.tagForeground}
    >
      <NativeTabs.Trigger name="(home)" accessibilityLabel="Home">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          md="home"
        />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search" accessibilityLabel="Search">
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cart" accessibilityLabel={cartLabel(cartCount)}>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'cart', selected: 'cart.fill' }}
          md="shopping_cart"
        />
        <NativeTabs.Trigger.Label>Cart</NativeTabs.Trigger.Label>
        {cartCount === 0 ? null : (
          <NativeTabs.Trigger.Badge>{badgeText(cartCount)}</NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger
        name="messages"
        accessibilityLabel={
          unreadCount === 0 ? 'Messages' : `Messages, ${unreadLabel(unreadCount)}`
        }
      >
        <NativeTabs.Trigger.Icon
          sf={{ default: 'bubble.left', selected: 'bubble.left.fill' }}
          md="chat"
        />
        <NativeTabs.Trigger.Label>Messages</NativeTabs.Trigger.Label>
        {unreadCount === 0 ? null : (
          <NativeTabs.Trigger.Badge>
            {badgeText(unreadCount)}
          </NativeTabs.Trigger.Badge>
        )}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account" accessibilityLabel="Account">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          md="person"
        />
        <NativeTabs.Trigger.Label>Account</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
