import { createFileRoute, notFound, useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'
import { OrderView } from '#/components/orders/OrderView'
import { requireSignedIn } from '#/lib/auth/redirect'
import { getOrder } from '#/lib/marketplace/orders.functions'
import { pageTitle } from '#/lib/site'

export const Route = createFileRoute('/orders/$id')({
  head: () => ({ meta: [{ title: pageTitle('Order') }] }),
  loader: async ({ params, location }) => {
    const details = requireSignedIn(
      await getOrder({ data: params.id }),
      location.href,
    )
    if (details === null) {
      throw notFound()
    }
    return details
  },
  component: OrderPage,
})

function OrderPage() {
  const details = Route.useLoaderData()
  const router = useRouter()
  const recheck = useCallback(
    () => router.invalidate({ filter: (match) => match.routeId === Route.id }),
    [router],
  )

  return <OrderView details={details} recheck={recheck} />
}
