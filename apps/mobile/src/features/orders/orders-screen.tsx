import {
  formatDate,
  formatMoney,
  type Order,
  ORDER_STATUS_LABEL,
} from '@auctionhouse/api-client'
import { Link, useRouter } from 'expo-router'
import { FlatList, Pressable, RefreshControl, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Icon } from '@/components/ui/icon'
import { PriceText } from '@/components/ui/price-text'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { StatusBadge } from '@/components/ui/status-badge'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { useOrders } from './queries'

function OrderRow({ order }: { order: Order }) {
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
        <Card style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1, gap: SPACE.sm }}>
            <View style={{ gap: SPACE.xxs }}>
              <AppText variant="small" tone="muted">
                Order from {date}
              </AppText>
              <PriceText
                minorUnits={order.totalMinorUnits}
                currency={order.currency}
              />
            </View>
            <StatusBadge label={status} />
          </View>
          <Icon name="chevron" color={theme.mutedForeground} />
        </Card>
      </Pressable>
    </Link>
  )
}

export function OrdersScreen() {
  const theme = useTheme()
  const router = useRouter()
  const auth = useAuth()
  const orders = useOrders()

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="bag"
        title="Sign in to see your orders"
        message="Your purchases and their delivery status appear here."
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || orders.isPending) {
    return <LoadingState label="Loading your orders" />
  }
  if (orders.isError) {
    return (
      <ErrorState
        failure={failureOf(orders.error)}
        onRetry={() => void orders.refetch()}
      />
    )
  }
  return (
    <FlatList
      data={orders.data}
      keyExtractor={(order) => order.id}
      renderItem={({ item }) => <OrderRow order={item} />}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.md, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={orders.isRefetching}
          onRefresh={() => void orders.refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        <EmptyState
          icon="bag"
          title="You have not bought anything yet."
          message="When you do, your orders appear here."
          action={
            <Button label="Browse listings" onPress={() => router.navigate('/')} />
          }
        />
      }
    />
  )
}
