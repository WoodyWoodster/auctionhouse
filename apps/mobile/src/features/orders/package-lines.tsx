import { formatMoney, type OrderLine } from '@auctionhouse/api-client'
import type { Currency } from '@auctionhouse/domain'
import { View } from 'react-native'
import { AppText } from '@/components/ui/app-text'
import { PriceText } from '@/components/ui/price-text'
import { SPACE } from '@/theme/tokens'

interface PackageItemsProps {
  lines: readonly OrderLine[]
  currency: Currency
}

export function PackageItems({ lines, currency }: PackageItemsProps) {
  return (
    <View style={{ gap: SPACE.sm }}>
      {lines.map((line) => (
        <View
          key={line.id}
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: SPACE.lg,
          }}
        >
          <AppText variant="ui" weight="medium" style={{ flex: 1 }}>
            {line.title}
            {line.quantity > 1 ? (
              <AppText variant="ui" tone="muted" tabular>
                {' '}
                × {line.quantity}
              </AppText>
            ) : null}
          </AppText>
          <PriceText
            minorUnits={line.unitPriceMinorUnits * line.quantity}
            currency={currency}
          />
        </View>
      ))}
    </View>
  )
}

interface PackageTotalsProps {
  itemsMinorUnits: number
  shippingMinorUnits: number
  currency: Currency
}

export function PackageTotals({
  itemsMinorUnits,
  shippingMinorUnits,
  currency,
}: PackageTotalsProps) {
  const shipping = formatMoney(shippingMinorUnits, currency)
  const total = formatMoney(itemsMinorUnits + shippingMinorUnits, currency)
  return (
    <View
      accessible
      accessibilityLabel={`Shipping: ${shipping}. Package total: ${total}`}
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        columnGap: SPACE.lg,
        rowGap: SPACE.xs,
      }}
    >
      <AppText variant="small" tone="muted">
        Shipping{' '}
        <AppText variant="small" tabular>
          {shipping}
        </AppText>
      </AppText>
      <AppText variant="small" tone="muted">
        Package total{' '}
        <AppText variant="small" weight="semibold" tabular>
          {total}
        </AppText>
      </AppText>
    </View>
  )
}
