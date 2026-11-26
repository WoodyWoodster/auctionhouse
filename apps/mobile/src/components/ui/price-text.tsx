import { formatMoney } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { AppText, type TextVariant } from './app-text'

const SIZE_VARIANT = {
  default: 'price',
  medium: 'priceMd',
  large: 'priceLg',
} as const satisfies Record<string, TextVariant>

interface PriceTextProps {
  minorUnits: number
  currency: Currency
  size?: keyof typeof SIZE_VARIANT
  unavailable?: boolean
}

export function PriceText({
  minorUnits,
  currency,
  size = 'default',
  unavailable = false,
}: PriceTextProps) {
  return (
    <AppText
      selectable
      tabular
      variant={SIZE_VARIANT[size]}
      {...(unavailable
        ? {
            tone: 'subtle' as const,
            weight: 'regular' as const,
            style: { textDecorationLine: 'line-through' as const },
          }
        : {})}
    >
      {formatMoney(minorUnits, currency)}
    </AppText>
  )
}
