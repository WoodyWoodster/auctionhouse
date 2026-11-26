import { useRouter } from 'expo-router'
import { Fragment, useState } from 'react'
import { RefreshControl, ScrollView, View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Notice } from '@/components/ui/notice'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/ui/screen-state'
import { Separator } from '@/components/ui/separator'
import { SignInPrompt } from '@/features/auth/sign-in-prompt'
import { AUTH_STATUS, useAuth } from '@/features/auth/use-auth'
import { failureOf } from '@/lib/api/http'
import { LAYOUT, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'
import { CartSellerGroup } from './cart-seller-group'
import { CartSummary } from './cart-summary'
import { itemCountLabel, sellerCountLabel } from './count-label'
import { useCart, useRemoveFromCart } from './queries'
import { StickyCheckoutBar } from './sticky-checkout-bar'

const CART_PURPOSE = 'Items from any seller go here, and you pay for them together.'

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
        message={CART_PURPOSE}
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
        message={CART_PURPOSE}
        action={
          <Button label="Start shopping" onPress={() => router.navigate('/')} />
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
          padding: LAYOUT.gutter,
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
        <AppText variant="ui" tone="muted" tabular>
          {itemCountLabel(cart.data.itemCount)} from{' '}
          {sellerCountLabel(cart.data.groups.length)}
        </AppText>
        <Notice message={remove.error} />
        <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
          {cart.data.groups.map((group, index) => (
            <Fragment key={group.sellerId}>
              {index === 0 ? null : <Separator />}
              <CartSellerGroup
                group={group}
                removingListingId={removingListingId}
                onRemove={onRemove}
              />
            </Fragment>
          ))}
        </Card>
        <CartSummary cart={cart.data} />
      </ScrollView>
      <StickyCheckoutBar cart={cart.data} />
    </View>
  )
}
