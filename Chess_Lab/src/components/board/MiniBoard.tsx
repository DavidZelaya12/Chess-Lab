import type { MiniBoardSpec } from '../../data/types'
import { cn } from '../../lib/cn'
import { Icon } from '../ui/Icon'

type MiniBoardProps = {
  spec: MiniBoardSpec
  pieceImage: string
  className?: string
}

const SIZE = 5

/** Pizarra 5×5 decorativa con el alcance de una pieza. */
export function MiniBoard({ spec, pieceImage, className }: MiniBoardProps) {
  const key = (row: number, col: number) => `${row}-${col}`
  const moves = new Set(spec.moves.map(([r, c]) => key(r, c)))
  const captures = new Set((spec.captures ?? []).map(([r, c]) => key(r, c)))

  return (
    <div
      aria-hidden="true"
      className={cn(
        'grid aspect-square grid-cols-5 grid-rows-5 overflow-hidden rounded',
        className,
      )}
    >
      {Array.from({ length: SIZE * SIZE }, (_, index) => {
        const row = Math.floor(index / SIZE)
        const col = index % SIZE
        const id = key(row, col)
        const isPiece = spec.piece[0] === row && spec.piece[1] === col
        return (
          <div
            key={id}
            className={cn(
              'flex items-center justify-center',
              (row + col) % 2 === 0 ? 'bg-board-light' : 'bg-board-dark',
            )}
          >
            {isPiece && <img src={pieceImage} alt="" className="size-[85%]" />}
            {moves.has(id) && (
              <span className="size-[38%] rounded-full bg-primary-container ring-2 ring-primary-shadow/40" />
            )}
            {captures.has(id) && (
              <Icon name="close" className="text-[clamp(12px,3vw,18px)] font-bold text-[#c0392b]" />
            )}
          </div>
        )
      })}
    </div>
  )
}
