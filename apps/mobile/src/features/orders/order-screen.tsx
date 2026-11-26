import { formatDate, formatMoney } from '@auctionhouse/api-client'
import { OrderStatus } from '@auctionhouse/domain'
import { useCallback } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { PostalAddress } from '@/components/marketplace/postal-address'
import { AppText } from '@/components/ui/app-text'
import { Card, CARD_TONE } from '@/components/ui/card'
import { Notice, NOTICE_KIND } from '@/components/ui/notice'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { reviewState } from './order-rules'
import { PaymentPending } from './payment-pending'
import { PurchaseCard } from './purchase-card'
import { useOrder, useReviewedSubOrderIds } from './queries'

const NOT_FOUND = 'This order could not be found.'
const NO_REVIEWS: readonly string[] = []

const STATUS_NOTE: Partial<Record<OrderStatus, string>> = {
  [OrderStatus.Paid]:
    'Payment received. The seller has been told to ship your order.',
  [OrderStatus.Cancelled]:
    'This order was cancelled before payment, so you were not charged.',
}

export function OrderScreen({ orderId }: { orderId: string }) {
  const theme = useTheme()
  const auth = useAuth()
  const found = useOrder(orderId)
  const reviewed = useReviewedSubOrderIds(found.data?.subOrders ?? [])
  const { refetch } = found
  const recheck = useCallback(() => refetch(), [refetch])

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="bag"
        title="Sign in to see this order"
        message="Orders are only visible to the account that placed them."
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || found.isPending) {
    return <LoadingState label="Loading order" />
  }
  if (found.isError) {
    return (
      <ErrorState
        failure={failureOf(found.error)}
        onRetry={() => void found.refetch()}
        notFoundMessage={NOT_FOUND}
      />
    )
  }

  const { order, subOrders, lines } = found.data
  const statusNote = STATUS_NOTE[order.status]

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: SPACE.lg,
        paddingBottom: SPACE.xxl,
        gap: SPACE.lg,
      }}
      refreshControl={
        <RefreshControl
          refreshing={found.isRefetching && order.status !== OrderStatus.Pending}
          onRefresh={() => void found.refetch()}
          tintColor={theme.primary}
        />
      }
    >
      <View style={{ gap: SPACE.xs }}>
        <AppText variant="title">Order from {formatDate(order.createdAt)}</AppText>
        <AppText tone="muted" tabular selectable>
          Total {formatMoney(order.totalMinorUnits, order.currency)}
        </AppText>
      </View>
      {order.status === OrderStatus.Pending ? (
        <PaymentPending recheck={recheck} />
      ) : null}
      {statusNote === undefined ? null : (
        <Notice kind={NOTICE_KIND.status} message={statusNote} />
      )}
      {order.status === OrderStatus.Paid ? (
        <Card tone={CARD_TONE.muted}>
          <PostalAddress
            heading="Delivery address"
            address={order.deliveryAddress}
            missingNote="No delivery address was collected for this order."
          />
        </Card>
      ) : null}
      {subOrders.map((subOrder, index) => (
        <PurchaseCard
          key={subOrder.id}
          orderId={order.id}
          subOrder={subOrder}
          lines={lines.filter((line) => line.subOrderId === subOrder.id)}
          currency={order.currency}
          review={reviewState(subOrder, reviewed.data ?? NO_REVIEWS)}
          position={
            subOrders.length > 1
              ? `Shipment ${index + 1} of ${subOrders.length}, sent by its own seller`
              : null
          }
        />
      ))}
    </ScrollView>
  )
}
