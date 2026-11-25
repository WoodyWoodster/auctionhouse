import { Button } from '#/components/ui/button'

interface PhotoThumbnailProps {
  src: string
  alt: string
  removal?: {
    isRemoving: boolean
    disabled: boolean
    onRemove: () => void
  }
}

export function PhotoThumbnail({ src, alt, removal }: PhotoThumbnailProps) {
  return (
    <li className="flex w-24 flex-col gap-2 sm:w-28">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="aspect-square w-full rounded-xl border bg-muted object-cover"
      />
      {removal === undefined ? null : (
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={removal.onRemove}
          disabled={removal.disabled}
          aria-busy={removal.isRemoving}
          className="h-11 text-muted-foreground"
        >
          {removal.isRemoving ? 'Removing…' : 'Remove'}
          <span className="sr-only">: {alt}</span>
        </Button>
      )}
    </li>
  )
}
