import { SITE } from '#/lib/site'
import type { ArithmeticRow } from '../Arithmetic'
import {
  POLICY,
  type SaleLine,
  breakDownSale,
  usd,
} from '../policy-facts'

const MINUS = '−'
const FEE_LABEL = `${SITE.name} fee`

interface SellerExample {
  title: string
  lines: readonly SaleLine[]
}

const SELLER_EXAMPLES: readonly SellerExample[] = [
  {
    title: 'One item with paid shipping',
    lines: [{ itemMinorUnits: 4000, shippingMinorUnits: 600 }],
  },
  {
    title: 'A small sale, where the minimum applies',
    lines: [{ itemMinorUnits: 500, shippingMinorUnits: 0 }],
  },
  {
    title: 'Two items bought by one buyer in one order',
    lines: [
      { itemMinorUnits: 12000, shippingMinorUnits: 1200 },
      { itemMinorUnits: 3500, shippingMinorUnits: 500 },
    ],
  },
]

const BUYER_CART: readonly SaleLine[] = [
  { itemMinorUnits: 4000, shippingMinorUnits: 600 },
  { itemMinorUnits: 1800, shippingMinorUnits: 450 },
]

export interface FeeExample {
  title: string
  rows: ArithmeticRow[]
  note?: string
}

function itemLabel(lines: readonly SaleLine[]): string {
  return lines.length === 1 ? 'Item price' : `Item prices (${lines.length})`
}

function sellerExample({ title, lines }: SellerExample): FeeExample {
  const sale = breakDownSale(lines)
  const percentage = `${POLICY.feePercent} of ${usd(sale.totalMinorUnits)}`
  return {
    title,
    rows: [
      { label: itemLabel(lines), amount: usd(sale.itemsMinorUnits) },
      {
        label: 'Shipping paid by the buyer',
        amount: usd(sale.shippingMinorUnits),
      },
      { label: 'Sale', amount: usd(sale.totalMinorUnits) },
      {
        label: sale.isMinimumFee
          ? `${FEE_LABEL}, the ${POLICY.feeMinimum} minimum`
          : `${FEE_LABEL}, ${percentage}`,
        amount: `${MINUS}${usd(sale.feeMinorUnits)}`,
      },
      {
        label: 'You receive',
        amount: usd(sale.payoutMinorUnits),
        isResult: true,
      },
    ],
    note: sale.isMinimumFee
      ? `${percentage} is ${usd(sale.percentageMinorUnits)}, which is less than ${POLICY.feeMinimum}, so the minimum is charged instead.`
      : undefined,
  }
}

export const SELLER_FEE_EXAMPLES: readonly FeeExample[] =
  SELLER_EXAMPLES.map(sellerExample)

function buyerExample(lines: readonly SaleLine[]): FeeExample {
  const items = lines.reduce((sum, line) => sum + line.itemMinorUnits, 0)
  const shipping = lines.reduce(
    (sum, line) => sum + line.shippingMinorUnits,
    0,
  )
  return {
    title: `A cart with items from ${lines.length} sellers`,
    rows: [
      ...lines.flatMap((line, index) => [
        {
          label: `Seller ${index + 1}, item`,
          amount: usd(line.itemMinorUnits),
        },
        {
          label: `Seller ${index + 1}, shipping`,
          amount: usd(line.shippingMinorUnits),
        },
      ]),
      { label: 'Fee added for the buyer', amount: POLICY.noCharge },
      { label: 'You pay', amount: usd(items + shipping), isResult: true },
    ],
  }
}

export const BUYER_FEE_EXAMPLE: FeeExample = buyerExample(BUYER_CART)
