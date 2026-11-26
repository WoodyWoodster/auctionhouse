import type { PostalAddress as Address } from '@auctionhouse/api-client'
import { addressLines } from '@auctionhouse/api-client'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { SPACE } from '@/theme/tokens'

interface PostalAddressProps {
  heading: string
  address: Address | null
  missingNote: string
}

export function PostalAddress({ heading, address, missingNote }: PostalAddressProps) {
  return (
    <View style={{ gap: SPACE.xxs }}>
      <AppText variant="small" tone="muted">
        {heading}
      </AppText>
      {address === null ? (
        <AppText variant="detail" tone="muted">
          {missingNote}
        </AppText>
      ) : (
        <AppText variant="detail" selectable>
          {addressLines(address).join('\n')}
        </AppText>
      )}
    </View>
  )
}
