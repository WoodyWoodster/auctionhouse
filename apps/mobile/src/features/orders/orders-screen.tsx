import { useRouter } from 'expo-router'
import { FlatList, RefreshControl } from 'react-native'
import { Button } from '@/components/ui/button'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { Separator } from '@/components/ui/separator'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { useTheme } from '@/theme/use-theme'
import { OrderRow } from './order-row'
import { useOrders } from './queries'

const ORDERS_PURPOSE =
  'When you buy something, you can follow each package here, from payment to delivery.'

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
        message={ORDERS_PURPOSE}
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
      ItemSeparatorComponent={Separator}
      {...(orders.data.length === 0 ? {} : { ListFooterComponent: Separator })}
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ flexGrow: 1 }}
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
          title="No orders yet."
          message={ORDERS_PURPOSE}
          action={
            <Button label="Start shopping" onPress={() => router.navigate('/')} />
          }
        />
      }
    />
  )
}
