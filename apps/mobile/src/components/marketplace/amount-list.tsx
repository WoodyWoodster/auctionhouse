import { formatMoney } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { HAIRLINE, SPACE } from '@/theme/tokens'
import { useTheme } from '@/theme/use-theme'

export interface AmountRow {
  label: string
  minorUnits: number
  isTotal?: boolean
}

interface AmountListProps {
  currency: Currency
  rows: readonly AmountRow[]
}

export function AmountList({ currency, rows }: AmountListProps) {
  const theme = useTheme()
  return (
    <View style={{ gap: SPACE.xs + SPACE.xxs }}>
      {rows.map((row) => {
        const amount = formatMoney(row.minorUnits, currency)
        const isTotal = row.isTotal === true
        return (
          <View
            key={row.label}
            accessible
            accessibilityLabel={`${row.label}: ${amount}`}
            style={[
              {
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: SPACE.md,
              },
              isTotal
                ? {
                    borderTopWidth: HAIRLINE,
                    borderTopColor: theme.border,
                    paddingTop: SPACE.sm,
                    marginTop: SPACE.xxs,
                  }
                : null,
            ]}
          >
            <AppText
              variant={isTotal ? 'body' : 'detail'}
              tone={isTotal ? 'default' : 'muted'}
              weight={isTotal ? 'bold' : 'regular'}
              style={{ flexShrink: 1 }}
            >
              {row.label}
            </AppText>
            <AppText
              variant={isTotal ? 'lead' : 'detail'}
              weight={isTotal ? 'bold' : 'medium'}
              tabular
              selectable
            >
              {amount}
            </AppText>
          </View>
        )
      })}
    </View>
  )
}
