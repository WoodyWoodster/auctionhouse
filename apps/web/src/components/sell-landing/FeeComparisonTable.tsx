import { formatMoney } from '@auctionhouse/api-client'
import { TEXT_LINK_CLASS } from '#/lib/layout'
import { cn } from '#/lib/utils'
import {
  FEE_CURRENCY,
  MARKETPLACE_FEES,
  type MarketplaceFees,
  type SaleExample,
} from './competitor-fees'

const NO_AMOUNT = '—'
const HEADER_CELL_CLASS = 'px-4 py-2.5 type-caption text-muted-foreground'
const FIGURE_CELL_CLASS = 'px-4 pt-3.5 text-right align-baseline tabular-nums'

interface FeeRowProps {
  marketplace: MarketplaceFees
  sale: SaleExample | null
}

function FeeRow({ marketplace, sale }: FeeRowProps) {
  return (
    <tbody
      className={cn(
        'border-t',
        marketplace.isOwn && 'border-l-2 border-l-foreground',
      )}
    >
      <tr>
        <th
          scope="row"
          className={cn(
            'px-4 pt-3.5 text-left align-baseline',
            marketplace.isOwn ? 'font-semibold' : 'font-medium',
          )}
        >
          {marketplace.name}
        </th>
        <td
          className={cn(FIGURE_CELL_CLASS, marketplace.isOwn && 'font-semibold')}
        >
          {sale === null
            ? NO_AMOUNT
            : formatMoney(marketplace.sellerFee(sale), FEE_CURRENCY)}
        </td>
        <td
          className={cn(FIGURE_CELL_CLASS, marketplace.isOwn && 'font-semibold')}
        >
          {sale === null ? NO_AMOUNT : marketplace.buyerFee(sale)}
        </td>
      </tr>
      <tr>
        <td colSpan={3} className="px-4 pt-1 pb-3.5 type-small text-muted-foreground">
          <p className="max-w-[64ch]">
            {marketplace.published} {marketplace.covers}
          </p>
          {marketplace.sources.length === 0 ? null : (
            <p className="mt-1">
              {marketplace.sources.length === 1 ? 'Source: ' : 'Sources: '}
              {marketplace.sources.map((source, index) => (
                <span key={source.href}>
                  {index === 0 ? null : ', '}
                  <a
                    href={source.href}
                    rel="noopener noreferrer"
                    className={cn(
                      TEXT_LINK_CLASS,
                      'font-normal text-muted-foreground',
                    )}
                  >
                    {source.label}
                  </a>
                </span>
              ))}
            </p>
          )}
        </td>
      </tr>
    </tbody>
  )
}

interface FeeComparisonTableProps {
  sale: SaleExample | null
  caption: string
}

export function FeeComparisonTable({ sale, caption }: FeeComparisonTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <table className="w-full table-fixed type-ui">
        <caption className="sr-only">{caption}</caption>
        <colgroup>
          <col />
          <col className="w-24 sm:w-32" />
          <col className="w-28 sm:w-40" />
        </colgroup>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className={cn(HEADER_CELL_CLASS, 'text-left')}>
              Marketplace
            </th>
            <th scope="col" className={cn(HEADER_CELL_CLASS, 'text-right')}>
              Seller pays
            </th>
            <th scope="col" className={cn(HEADER_CELL_CLASS, 'text-right')}>
              Buyer pays extra
            </th>
          </tr>
        </thead>
        {MARKETPLACE_FEES.map((marketplace) => (
          <FeeRow
            key={marketplace.name}
            marketplace={marketplace}
            sale={sale}
          />
        ))}
      </table>
    </div>
  )
}
