import { useState } from 'react'
import type { Attack } from '../../lib/attacks'
import { PIECE_IMAGES, type PieceCode } from '../../lib/chess'
import { cn } from '../../lib/cn'
import { AttackArrows } from './AttackArrows'

export type LabCell = {
  piece?: PieceCode
  /** La pieza de esta casilla ataca o es atacada por otra. */
  conflict?: boolean
  /** Piezas que atacan a la de esta casilla (se muestran en miniatura). */
  attackers?: PieceCode[]
  /** Descripción accesible de la casilla (p. ej. “e4, reina 2”). */
  description: string
}

type LabBoardProps = {
  n: number
  cells: LabCell[]
  label: string
  onSquareClick?: (square: number) => void
  /** Flechas de ataque entre piezas en conflicto. */
  attacks?: Attack[]
  className?: string
}

/** Miniaturas visibles en la esquina; el resto se resume en “+N”. */
const MAX_BADGES = 2

/** Tablero n×n del laboratorio: piezas y conflictos. */
export function LabBoard({ n, cells, label, onSquareClick, attacks = [], className }: LabBoardProps) {
  const interactive = Boolean(onSquareClick)
  const [focus, setFocus] = useState<number | null>(null)
  const coordSize = n > 8 ? 'text-[clamp(6px,1.3vw,10px)]' : 'text-[clamp(7px,1.6vw,11px)]'

  return (
    <div className={cn('rounded-xl bg-surface-container-high p-1.5 sm:p-2', className)}>
      <div className="relative" onPointerLeave={() => setFocus(null)}>
        <div
          role="group"
          aria-label={label}
          onBlur={() => setFocus(null)}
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
                {cell.piece && cell.attackers && cell.attackers.length > 0 && (
                  <AttackerBadge attackers={cell.attackers} />
                )}
              </>
            )

            const squareClass = cn(
              'relative flex items-center justify-center',
              dark ? 'bg-board-dark' : 'bg-board-light',
            )

            if (!interactive) {
              return (
                <div
                  key={square}
                  className={squareClass}
                  aria-label={cell.description}
                  role="img"
                  onPointerEnter={() => setFocus(square)}
                >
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
                onPointerEnter={() => setFocus(square)}
                onFocus={() => setFocus(square)}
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
        <AttackArrows n={n} attacks={attacks} focus={focus} />
      </div>
    </div>
  )
}

/** Esquina superior derecha: quién ataca a esta pieza. */
function AttackerBadge({ attackers }: { attackers: PieceCode[] }) {
  const visible = attackers.slice(0, MAX_BADGES)
  const extra = attackers.length - visible.length
  return (
    <span
      aria-hidden="true"
      className="absolute right-[3%] top-[3%] z-10 flex h-[34%] items-center gap-px rounded-full bg-danger px-[3%] shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
    >
      {visible.map((code, i) => (
        <img key={i} src={PIECE_IMAGES[code]} alt="" draggable={false} className="h-[86%] w-auto" />
      ))}
      {extra > 0 && (
        <span className="pr-[2px] text-[clamp(7px,1.2vw,11px)] font-bold leading-none text-white">+{extra}</span>
      )}
    </span>
  )
}
