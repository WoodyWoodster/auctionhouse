import { Currency } from '@auctionhouse/domain'
import { formatMoney } from '@auctionhouse/api-client'
import { estimatePayout } from '#/components/sell/listing-payout'
import { SITE } from '#/lib/site'
import { SELLER_TERMS } from './seller-terms'

const BASIS_POINTS_PER_WHOLE = 10_000

export const FEE_CURRENCY = Currency.USD
export const FEES_CHECKED_ON = '2026-11-25'
export const NO_FEE = 'None'

export interface SaleExample {
  itemMinorUnits: number
  shippingMinorUnits: number
}

export interface FeeSource {
  label: string
  href: string
}

export interface MarketplaceFees {
  name: string
  isOwn: boolean
  published: string
  covers: string
  sellerFee: (sale: SaleExample) => number
  buyerFee: (sale: SaleExample) => string
  sources: readonly FeeSource[]
}

function share(minorUnits: number, basisPoints: number): number {
  return Math.round((minorUnits * basisPoints) / BASIS_POINTS_PER_WHOLE)
}

function gross({ itemMinorUnits, shippingMinorUnits }: SaleExample): number {
  return itemMinorUnits + shippingMinorUnits
}

function noBuyerFee(): string {
  return NO_FEE
}

const EBAY = {
  rateBasisPoints: 1360,
  perOrderMinorUnits: 40,
  smallOrderMinorUnits: 30,
  smallOrderCeilingMinorUnits: 1000,
} as const

const ETSY = {
  listingMinorUnits: 20,
  transactionBasisPoints: 650,
  processingBasisPoints: 300,
  processingFixedMinorUnits: 25,
} as const

const MERCARI = { sellerBasisPoints: 1000, buyerBasisPoints: 360 } as const

const DEPOP = { processingBasisPoints: 330, processingFixedMinorUnits: 45 } as const

const POSHMARK = {
  flatMinorUnits: 295,
  flatBelowMinorUnits: 1500,
  rateBasisPoints: 2000,
} as const

const REVERB = {
  sellingBasisPoints: 500,
  processingBasisPoints: 319,
  processingFixedMinorUnits: 49,
} as const

const FACEBOOK = { rateBasisPoints: 1000, minimumMinorUnits: 80 } as const

export const MARKETPLACE_FEES: readonly MarketplaceFees[] = [
  {
    name: SITE.name,
    isOwn: true,
    published: `${SELLER_TERMS.feePercent} of the sale, ${SELLER_TERMS.feeMinimum} minimum per order. No listing fee.`,
    covers:
      'Charged on the item plus shipping. It is the only amount taken from a sale.',
    sellerFee: (sale) =>
      estimatePayout(sale.itemMinorUnits, sale.shippingMinorUnits).feeMinorUnits,
    buyerFee: noBuyerFee,
    sources: [],
  },
  {
    name: 'Depop',
    isOwn: false,
    published: 'No selling fee. Payment processing of 3.3% plus $0.45.',
    covers:
      'Processing is charged on the item, shipping and tax. Buyers pay a marketplace fee of up to 5% plus up to $1, introduced in July 2024.',
    sellerFee: (sale) =>
      share(gross(sale), DEPOP.processingBasisPoints) +
      DEPOP.processingFixedMinorUnits,
    buyerFee: () => 'Up to 5% + $1',
    sources: [
      {
        label: 'Depop help centre, seller fees',
        href: 'https://depophelp.zendesk.com/hc/en-gb/articles/360001791127',
      },
      {
        label: 'Depop announcement of the buyer fee',
        href: 'https://news.depop.com/depop-removes-selling-fees-in-the-united-states-evolves-fee-structure/',
      },
    ],
  },
  {
    name: 'eBay',
    isOwn: false,
    published:
      '13.6% of the sale plus $0.40 per order ($0.30 on orders of $10 or less).',
    covers:
      'Most categories, for sellers without a Store. Charged on the item, shipping and sales tax.',
    sellerFee: (sale) =>
      share(gross(sale), EBAY.rateBasisPoints) +
      (gross(sale) <= EBAY.smallOrderCeilingMinorUnits
        ? EBAY.smallOrderMinorUnits
        : EBAY.perOrderMinorUnits),
    buyerFee: noBuyerFee,
    sources: [
      {
        label: 'eBay help, selling fees',
        href: 'https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822',
      },
    ],
  },
  {
    name: 'Etsy',
    isOwn: false,
    published:
      '$0.20 listing fee, 6.5% transaction fee, and 3% plus $0.25 payment processing.',
    covers:
      'Charged on the item plus shipping. A further 15% applies to sales that come from an ad Etsy places off its site.',
    sellerFee: (sale) =>
      ETSY.listingMinorUnits +
      share(gross(sale), ETSY.transactionBasisPoints) +
      share(gross(sale), ETSY.processingBasisPoints) +
      ETSY.processingFixedMinorUnits,
    buyerFee: noBuyerFee,
    sources: [{ label: 'Etsy sell page', href: 'https://www.etsy.com/sell' }],
  },
  {
    name: 'Facebook Marketplace',
    isOwn: false,
    published: '10% of the sale, $0.80 minimum, on shipped orders.',
    covers:
      'Orders shipped and paid for through Facebook checkout. Local pickup has no fee.',
    sellerFee: (sale) =>
      Math.max(
        share(gross(sale), FACEBOOK.rateBasisPoints),
        FACEBOOK.minimumMinorUnits,
      ),
    buyerFee: noBuyerFee,
    sources: [
      {
        label: 'Facebook help centre',
        href: 'https://www.facebook.com/help/796066857221106',
      },
    ],
  },
  {
    name: 'Mercari',
    isOwn: false,
    published: '10% selling fee.',
    covers:
      'Charged on the item plus buyer-paid shipping. Buyers pay a 3.6% Buyer Protection fee on the item plus shipping.',
    sellerFee: (sale) => share(gross(sale), MERCARI.sellerBasisPoints),
    buyerFee: (sale) =>
      formatMoney(share(gross(sale), MERCARI.buyerBasisPoints), FEE_CURRENCY),
    sources: [
      {
        label: 'Mercari help centre, fees',
        href: 'https://www.mercari.com/us/help_center/article/169/',
      },
    ],
  },
  {
    name: 'Poshmark',
    isOwn: false,
    published: '$2.95 on sales under $15, 20% on sales of $15 or more.',
    covers:
      'Charged on the item price only. The buyer pays for a Poshmark shipping label separately.',
    sellerFee: (sale) =>
      sale.itemMinorUnits < POSHMARK.flatBelowMinorUnits
        ? POSHMARK.flatMinorUnits
        : share(sale.itemMinorUnits, POSHMARK.rateBasisPoints),
    buyerFee: noBuyerFee,
    sources: [{ label: 'Poshmark sell page', href: 'https://poshmark.com/sell' }],
  },
  {
    name: 'Reverb',
    isOwn: false,
    published: '5% selling fee, and 3.19% plus $0.49 payment processing.',
    covers: 'Charged on the item plus shipping.',
    sellerFee: (sale) =>
      share(gross(sale), REVERB.sellingBasisPoints) +
      share(gross(sale), REVERB.processingBasisPoints) +
      REVERB.processingFixedMinorUnits,
    buyerFee: noBuyerFee,
    sources: [
      {
        label: 'Reverb help centre, payment processing fee',
        href: 'https://help.reverb.com/hc/en-us/articles/41988540155931-What-is-a-payment-processing-fee',
      },
    ],
  },
]
