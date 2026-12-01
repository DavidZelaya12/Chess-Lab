import type { ReactNode } from 'react'
import {
  FILES,
  PIECE_IMAGES,
  RANKS,
  isDarkSquare,
  pieceName,
  squareAt,
  type Position,
  type Square,
} from '../../lib/chess'
import { cn } from '../../lib/cn'

export type SquareMark = 'active' | 'selected'

type ChessBoardProps = {
  /** Nombre accesible del tablero. */
  label: string
  position?: Position
  marks?: Partial<Record<Square, SquareMark>>
  /** Casillas con punto de movimiento posible. */
  dots?: Square[]
  /** Contenido extra dentro de una casilla (números de paso, etc.). */
  labels?: Partial<Record<Square, ReactNode>>
  onSquareClick?: (square: Square) => void
  coordinates?: boolean
  framed?: boolean
  className?: string
}

export function ChessBoard({
  label,
  position = {},
  marks = {},
  dots = [],
  labels = {},
  onSquareClick,
  coordinates = true,
  framed = true,
  className,
}: ChessBoardProps) {
  const dotSet = new Set(dots)
  const interactive = Boolean(onSquareClick)

  const grid = (
    <div
      role="group"
      aria-label={label}
      className="grid aspect-square w-full grid-cols-8 grid-rows-8 select-none overflow-hidden rounded"
    >
      {RANKS.map((rank, rankIndex) =>
        FILES.map((file, fileIndex) => {
          const square = squareAt(fileIndex, rankIndex)
          const dark = isDarkSquare(fileIndex, rankIndex)
          const piece = position[square]
          const mark = marks[square]
          const extra = labels[square]
          const coordColor = dark ? 'text-board-light' : 'text-board-dark'

          const content = (
            <>
              {coordinates && fileIndex === 0 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute left-[6%] top-[3%] text-[clamp(7px,1.6vw,11px)] font-bold leading-none',
                    coordColor,
                  )}
                >
                  {rank}
                </span>
              )}
              {coordinates && rankIndex === 7 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute bottom-[3%] right-[6%] text-[clamp(7px,1.6vw,11px)] font-bold leading-none',
                    coordColor,
                  )}
                >
                  {file}
                </span>
              )}
              {mark === 'selected' && (
                <span
                  aria-hidden="true"
                  className="absolute inset-[12%] rounded-sm border-[3px] border-primary-shadow bg-primary-container/70"
                />
              )}
              {dotSet.has(square) && (
                <span
                  aria-hidden="true"
                  className="absolute size-[30%] rounded-full bg-primary-container/80 ring-4 ring-primary-container/30"
                />
              )}
              {piece && (
                <img
                  src={PIECE_IMAGES[piece]}
                  alt=""
                  draggable={false}
                  className="relative size-[86%] drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)]"
                />
              )}
              {extra}
            </>
          )

          const squareClass = cn(
            'relative flex items-center justify-center',
            mark === 'active'
              ? 'bg-board-active'
              : dark
                ? 'bg-board-dark'
                : 'bg-board-light',
          )

          if (!interactive) {
            return (
              <div key={square} className={squareClass}>
                {content}
              </div>
            )
          }

          const description = [
            square,
            piece ? pieceName(piece) : null,
            mark === 'selected' ? 'marcada' : null,
          ]
            .filter(Boolean)
            .join(', ')

          return (
            <button
              key={square}
              type="button"
              aria-label={description}
              aria-pressed={mark === 'selected'}
              onClick={() => onSquareClick?.(square)}
              className={cn(
                squareClass,
                'cursor-pointer transition-[filter] hover:brightness-95 focus-visible:z-10 focus-visible:outline-offset-[-3px]',
              )}
            >
              {content}
            </button>
          )
        }),
      )}
    </div>
  )

  if (!framed) return <div className={className}>{grid}</div>

  return (
    <div
      className={cn(
        'rounded-xl bg-surface-container-high p-1.5 sm:p-2',
        className,
      )}
    >
      {grid}
    </div>
  )
}
