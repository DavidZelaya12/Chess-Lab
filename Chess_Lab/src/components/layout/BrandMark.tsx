import { PIECE_IMAGES } from '../../lib/chess'
import { cn } from '../../lib/cn'

type BrandMarkProps = {
  size?: 'sm' | 'md'
  className?: string
}

/** Logotipo: caballo blanco sobre tecla verde con relieve. */
export function BrandMark({ size = 'md', className }: BrandMarkProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-lg border-b-4 border-primary-shadow bg-primary-container',
        size === 'md' ? 'size-10 p-1' : 'size-7 border-b-2 p-0.5',
        className,
      )}
    >
      <img src={PIECE_IMAGES.N} alt="" className="size-full" draggable={false} />
    </span>
  )
}
