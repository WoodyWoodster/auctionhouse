import { formatDate, formatMoney } from '@auctionhouse/api-client'
import { OrderStatus } from '@auctionhouse/domain'
import { useCallback } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { ErrorState, LoadingState } from '@/components/ui/screen-state'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { orderContentsLabel } from './order-counts'
import { OrderNotice } from './order-notice'
import { reviewState } from './order-rules'
import { OrderSummary } from './order-summary'
import { PurchaseCard } from './purchase-card'
import { useOrder, useReviewedSubOrderIds } from './queries'

const NOT_FOUND = 'This order could not be found.'
const NO_REVIEWS: readonly string[] = []
const SINGLE_PACKAGE_HEADING = 'Your package'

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
  const hasSeveralPackages = subOrders.length > 1

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{
        padding: LAYOUT.gutter,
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
      <View style={{ gap: SPACE.xxs }}>
        <AppText variant="titleLg" tabular>
          Order from {formatDate(order.createdAt)}
        </AppText>
        <AppText variant="ui" tone="muted" tabular selectable>
          {orderContentsLabel(lines, subOrders.length)} ·{' '}
          {formatMoney(order.totalMinorUnits, order.currency)}
        </AppText>
      </View>
      <OrderNotice order={order} subOrders={subOrders} recheck={recheck} />
      {subOrders.map((subOrder, index) => (
        <PurchaseCard
          key={subOrder.id}
          orderId={order.id}
          subOrder={subOrder}
          lines={lines.filter((line) => line.subOrderId === subOrder.id)}
          currency={order.currency}
          review={reviewState(subOrder, reviewed.data ?? NO_REVIEWS)}
          heading={
            hasSeveralPackages
              ? `Package ${index + 1} of ${subOrders.length}`
              : SINGLE_PACKAGE_HEADING
          }
          showsTotals={hasSeveralPackages}
        />
      ))}
      <OrderSummary order={order} subOrders={subOrders} lines={lines} />
    </ScrollView>
  )
}
