import { formatMoney } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { Text, type TextStyle } from 'react-native'
import { useTypeface } from '@/theme/fonts'
import { FONT_SIZE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

const PRICE_TRACKING = -0.3

const SIZE = {
  default: { fontSize: FONT_SIZE.price, lineHeight: 22 },
  medium: { fontSize: FONT_SIZE.priceMedium, lineHeight: 28 },
  large: { fontSize: FONT_SIZE.priceLarge, lineHeight: 38 },
} as const satisfies Record<string, TextStyle>

interface PriceTextProps {
  minorUnits: number
  currency: Currency
  size?: keyof typeof SIZE
  unavailable?: boolean
}

export function PriceText({
  minorUnits,
  currency,
  size = 'default',
  unavailable = false,
}: PriceTextProps) {
  const theme = useTheme()
  const typeface = useTypeface()
  return (
    <Text
      selectable
      style={[
        SIZE[size],
        typeface(unavailable ? 'regular' : 'bold'),
        {
          color: unavailable ? theme.mutedForeground : theme.foreground,
          fontVariant: ['tabular-nums'],
          letterSpacing: PRICE_TRACKING,
          textDecorationLine: unavailable ? 'line-through' : 'none',
        },
      ]}
    >
      {formatMoney(minorUnits, currency)}
    </Text>
  )
}
