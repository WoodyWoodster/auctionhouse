import { FlatList, RefreshControl } from 'react-native'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { SaleCard } from './sale-card'
import { useSellerSales } from './selling'

export function SalesScreen() {
  const theme = useTheme()
  const auth = useAuth()
  const sales = useSellerSales(auth.isSignedIn)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="truck"
        title="Sign in to see your sales"
        message="Sales, delivery addresses and payouts appear here."
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || sales.isPending) {
    return <LoadingState label="Loading your sales" />
  }
  if (sales.isError) {
    return (
      <ErrorState
        failure={failureOf(sales.error)}
        onRetry={() => void sales.refetch()}
      />
    )
  }
  return (
    <FlatList
      data={sales.data}
      keyExtractor={(sale) => sale.subOrder.id}
      renderItem={({ item }) => <SaleCard sale={item} />}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: SPACE.lg, gap: SPACE.md, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={sales.isRefetching}
          onRefresh={() => void sales.refetch()}
          tintColor={theme.primary}
        />
      }
      ListEmptyComponent={
        <EmptyState
          icon="truck"
          title="No sales yet."
          message="When a buyer pays for one of your listings, it appears here with the address to ship to."
        />
      }
    />
  )
}
