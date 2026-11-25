import { addressLines } from '@auctionhouse/api-client'
import type { PostalAddress as Address } from '@auctionhouse/api-client'

interface PostalAddressProps {
  heading: string
  address: Address | null
  missingNote: string
}

export function PostalAddress({
  heading,
  address,
  missingNote,
}: PostalAddressProps) {
  return (
    <div className="text-sm">
      <p className="text-muted-foreground">{heading}</p>
      {address === null ? (
        <p className="mt-1 max-w-prose">{missingNote}</p>
      ) : (
        <address className="mt-1 leading-relaxed not-italic">
          {addressLines(address).map((line, index) => (
            <span key={`${index}-${line}`} className="block break-words">
              {line}
            </span>
          ))}
        </address>
      )}
    </div>
  )
}
