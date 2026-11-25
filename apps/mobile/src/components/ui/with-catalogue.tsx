import type { Catalogue } from '@auctionhouse/api-client'
import type { ReactNode } from 'react'
import { useCatalogue } from '@/features/catalogue/queries'
import { failureOf } from '@/lib/api/http'
import { ErrorState, LoadingState } from './screen-state'

export function WithCatalogue({
  children,
}: {
  children: (catalogue: Catalogue) => ReactNode
}) {
  const catalogue = useCatalogue()
  if (catalogue.isPending) {
    return <LoadingState />
  }
  if (catalogue.isError) {
    return (
      <ErrorState
        failure={failureOf(catalogue.error)}
        onRetry={() => void catalogue.refetch()}
      />
    )
  }
  return children(catalogue.data)
}
