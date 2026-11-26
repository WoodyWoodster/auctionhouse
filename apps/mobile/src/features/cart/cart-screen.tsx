import { useRouter } from 'expo-router'
import { useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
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
import { CartSellerGroup } from './cart-seller-group'
import { CartSummary } from './cart-summary'
import { useCart, useRemoveFromCart } from './queries'
import { StickyPayBar } from './sticky-pay-bar'

export function CartScreen() {
  const theme = useTheme()
  const router = useRouter()
  const auth = useAuth()
  const cart = useCart()
  const remove = useRemoveFromCart()
  const [removingListingId, setRemovingListingId] = useState<string | null>(null)

  if (auth.status === AUTH_STATUS.signedOut) {
    return (
      <SignInPrompt
        icon="cart"
        title="Sign in to use your cart"
        message="Add items from any seller and pay for them all at once."
      />
    )
  }
  if (auth.status === AUTH_STATUS.loading || cart.isPending) {
    return <LoadingState label="Loading your cart" />
  }
  if (cart.isError) {
    return (
      <ErrorState
        failure={failureOf(cart.error)}
        onRetry={() => void cart.refetch()}
      />
    )
  }
  if (cart.data.itemCount === 0) {
    return (
      <EmptyState
        icon="cart"
        title="Your cart is empty."
        message="Add items from any seller and pay for them all at once."
        action={
          <Button label="Browse listings" onPress={() => router.navigate('/')} />
        }
      />
    )
  }

  function onRemove(listingId: string) {
    setRemovingListingId(listingId)
    remove.run(listingId, { onSettled: () => setRemovingListingId(null) })
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          padding: SPACE.lg,
          paddingBottom: SPACE.xxl,
          gap: SPACE.lg,
        }}
        refreshControl={
          <RefreshControl
            refreshing={cart.isRefetching}
            onRefresh={() => void cart.refetch()}
            tintColor={theme.primary}
          />
        }
      >
        <Notice message={remove.error} />
        {cart.data.groups.map((group) => (
          <CartSellerGroup
            key={group.sellerId}
            group={group}
            removingListingId={removingListingId}
            onRemove={onRemove}
          />
        ))}
        <CartSummary cart={cart.data} />
      </ScrollView>
      <StickyPayBar cart={cart.data} />
    </View>
  )
}
