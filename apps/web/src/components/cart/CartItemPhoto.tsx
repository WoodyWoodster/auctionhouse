const FRAME_CLASS = 'aspect-square w-20 shrink-0 rounded-xl border bg-muted sm:w-24'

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
