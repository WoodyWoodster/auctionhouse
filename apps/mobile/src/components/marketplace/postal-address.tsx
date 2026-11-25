import type { PostalAddress as Address } from '@auctionhouse/api-client'
import { addressLines } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'

interface PostalAddressProps {
  heading: string
  address: Address | null
  missingNote: string
}

export function PostalAddress({ heading, address, missingNote }: PostalAddressProps) {
  return (
    <View style={{ gap: 2 }}>
      <AppText variant="label">{heading}</AppText>
      {address === null ? (
        <AppText tone="muted">{missingNote}</AppText>
      ) : (
        <AppText selectable>{addressLines(address).join('\n')}</AppText>
      )}
    </View>
  )
}
