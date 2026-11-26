import {
  formatDate,
  formatMoney,
  type Order,
  ORDER_STATUS_LABEL,
} from '@auctionhouse/api-client'
import { Link } from 'expo-router'
import { Pressable, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Icon } from '@/components/ui/icon'
import { PriceText } from '@/components/ui/price-text'
import { StatusBadge } from '@/components/ui/status-badge'
import { ICON_SIZE, LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { ORDER_STATUS_TONE } from './status-tone'

export function OrderRow({ order }: { order: Order }) {
  const theme = useTheme()
  const date = formatDate(order.createdAt)
  const total = formatMoney(order.totalMinorUnits, order.currency)
  const status = ORDER_STATUS_LABEL[order.status]
  return (
    <Link href={{ pathname: '/orders/[id]', params: { id: order.id } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={`Order from ${date}, ${total}, ${status}`}
      >
        {({ pressed }) => (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: SPACE.md,
              paddingHorizontal: LAYOUT.gutter,
              paddingVertical: SPACE.md,
              backgroundColor: pressed ? theme.surface : theme.background,
            }}
          >
            <View style={{ flex: 1, gap: SPACE.sm }}>
              <AppText variant="titleSm" accessibilityRole="text" tabular>
                Order from {date}
              </AppText>
              <StatusBadge label={status} tone={ORDER_STATUS_TONE[order.status]} />
            </View>
            <PriceText minorUnits={order.totalMinorUnits} currency={order.currency} />
            <Icon name="chevron" size={ICON_SIZE.sm} color={theme.subtle} />
          </View>
        )}
      </Pressable>
    </Link>
  )
}
