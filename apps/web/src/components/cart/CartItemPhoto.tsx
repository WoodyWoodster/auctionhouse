const FRAME_CLASS = 'aspect-4/3 w-24 shrink-0 rounded-md border bg-muted'

export function CartItemPhoto({ imageUrl }: { imageUrl: string | null }) {
  if (imageUrl === null) {
    return (
      <div
        aria-hidden="true"
        className={`${FRAME_CLASS} flex items-center justify-center text-sm text-muted-foreground`}
      >
        No photo
      </div>
    )
  }
  return (
    <img
      src={imageUrl}
      alt=""
      loading="lazy"
      decoding="async"
      className={`${FRAME_CLASS} object-cover`}
    />
  )
}
