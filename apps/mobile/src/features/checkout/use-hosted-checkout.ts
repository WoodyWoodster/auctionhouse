import { API_PATH, type ApiFailure } from '@auctionhouse/api-client'
import { useQueryClient } from '@tanstack/react-query'
import * as Linking from 'expo-linking'
import { useRouter } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { api } from '@/lib/api/client'
import type { ApiResult } from '@/lib/api/http'
import {
  CHECKOUT_RETURN_TO,
  CHECKOUT_RETURN_URL,
  orderIdFromReturnUrl,
  readStartedCheckoutBody,
  type StartedCheckout,
} from '@/lib/checkout/return-url'
import { QUERY_KEY } from '@/lib/query/keys'
import { useApiMutation } from '@/lib/query/use-api-mutation'

const SUCCESS = 'success'

export function startCartCheckout(): Promise<ApiResult<StartedCheckout>> {
  return api.post(
    API_PATH.cartCheckout,
    { returnTo: CHECKOUT_RETURN_TO },
    readStartedCheckoutBody,
  )
}

export function startBuyNow(
  listingId: string,
): Promise<ApiResult<StartedCheckout>> {
  return api.post(
    API_PATH.checkout,
    { listingId, returnTo: CHECKOUT_RETURN_TO },
    readStartedCheckoutBody,
  )
}

interface HostedCheckoutOptions {
  start: () => Promise<ApiResult<StartedCheckout>>
  describeFailure: (failure: ApiFailure) => string
}

async function payInBrowser(started: StartedCheckout): Promise<string> {
  try {
    const session = await WebBrowser.openAuthSessionAsync(
      started.url,
      CHECKOUT_RETURN_URL,
    )
    const returnedId =
      session.type === SUCCESS ? orderIdFromReturnUrl(session.url) : null
    return returnedId ?? started.orderId
  } catch {
    await Linking.openURL(started.url).catch(() => undefined)
    return started.orderId
  }
}

export function useHostedCheckout({ start, describeFailure }: HostedCheckoutOptions) {
  const router = useRouter()
  const queryClient = useQueryClient()
  return useApiMutation({
    request: (_: void) => start(),
    describeFailure,
    onFailure: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY.cart }),
    onSuccess: async (started) => {
      const orderId = await payInBrowser(started)
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.cart })
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY.orders })
      router.navigate({ pathname: '/orders/[id]', params: { id: orderId } })
    },
  })
}
