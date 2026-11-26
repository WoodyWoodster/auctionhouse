import { Stack } from 'expo-router/stack'
import { OrdersScreen } from '@/features/orders/orders-screen'

export default function OrdersRoute() {
  return (
    <>
      <Stack.Screen options={{ title: 'Orders' }} />
      <OrdersScreen />
    </>
  )
}
