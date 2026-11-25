import { useLocalSearchParams } from 'expo-router'
import { OrderScreen } from '@/features/orders/order-screen'

export default function OrderRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  return <OrderScreen orderId={id} />
}
