import { formatMoney } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { SPACE } from '@/theme/tokens'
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
    <View style={{ gap: SPACE.xs }}>
      {rows.map((row) => {
        const amount = formatMoney(row.minorUnits, currency)
        const weight = row.isTotal === true ? '700' : '400'
        return (
          <View
            key={row.label}
            accessible
            accessibilityLabel={`${row.label}: ${amount}`}
            style={[
              {
                flexDirection: 'row',
                justifyContent: 'space-between',
                gap: SPACE.md,
              },
              row.isTotal === true
                ? {
                    borderTopWidth: 1,
                    borderTopColor: theme.border,
                    paddingTop: SPACE.xs,
                  }
                : null,
            ]}
          >
            <AppText
              tone={row.isTotal === true ? 'default' : 'muted'}
              style={{ fontWeight: weight, flexShrink: 1 }}
            >
              {row.label}
            </AppText>
            <AppText tabular selectable style={{ fontWeight: weight }}>
              {amount}
            </AppText>
          </View>
        )
      })}
    </View>
  )
}
