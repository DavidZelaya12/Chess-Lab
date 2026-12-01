import { PIECE_IMAGES, type PieceCode } from '../../lib/chess'
import { cn } from '../../lib/cn'

export type LabCell = {
  piece?: PieceCode
  /** La pieza de esta casilla ataca o es atacada por otra. */
  conflict?: boolean
  /** Descripción accesible de la casilla (p. ej. “e4, reina 2”). */
  description: string
}

type LabBoardProps = {
  n: number
  cells: LabCell[]
  label: string
  onSquareClick?: (square: number) => void
  className?: string
}

/** Tablero n×n del laboratorio: piezas y conflictos. */
export function LabBoard({ n, cells, label, onSquareClick, className }: LabBoardProps) {
  const interactive = Boolean(onSquareClick)
  const coordSize = n > 8 ? 'text-[clamp(6px,1.3vw,10px)]' : 'text-[clamp(7px,1.6vw,11px)]'

  return (
    <div className={cn('rounded-xl bg-surface-container-high p-1.5 sm:p-2', className)}>
      <div
        role="group"
        aria-label={label}
        className="grid aspect-square w-full select-none overflow-hidden rounded"
        style={{
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((cell, square) => {
          const row = Math.floor(square / n)
          const column = square % n
          const dark = (row + column) % 2 === 1
          const coordColor = dark ? 'text-board-light' : 'text-board-dark'

          const content = (
            <>
              {column === 0 && (
                <span
                  aria-hidden="true"
                  className={cn('absolute left-[6%] top-[3%] font-bold leading-none', coordSize, coordColor)}
                >
                  {n - row}
                </span>
              )}
              {row === n - 1 && (
                <span
                  aria-hidden="true"
                  className={cn('absolute bottom-[3%] right-[6%] font-bold leading-none', coordSize, coordColor)}
                >
                  {String.fromCharCode(97 + column)}
                </span>
              )}
              {cell.conflict && (
                <span
                  aria-hidden="true"
                  className="absolute inset-[5%] rounded-sm border-[3px] border-danger bg-danger/25"
                />
              )}
              {cell.piece && (
                <img
                  src={PIECE_IMAGES[cell.piece]}
                  alt=""
                  draggable={false}
                  className="relative size-[84%] drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)]"
                />
              )}
            </>
          )

          const squareClass = cn(
            'relative flex items-center justify-center',
            dark ? 'bg-board-dark' : 'bg-board-light',
          )

          if (!interactive) {
            return (
              <div key={square} className={squareClass} aria-label={cell.description} role="img">
                {content}
              </div>
            )
          }

          return (
            <button
              key={square}
              type="button"
              aria-label={cell.description}
              onClick={() => onSquareClick?.(square)}
              className={cn(
                squareClass,
                'cursor-pointer transition-[filter] hover:brightness-95 focus-visible:z-10 focus-visible:outline-offset-[-3px]',
              )}
            >
              {content}
            </button>
          )
        })}
      </div>
    </div>
  )
}
