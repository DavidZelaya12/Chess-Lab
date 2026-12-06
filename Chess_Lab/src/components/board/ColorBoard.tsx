import type { ReactNode } from 'react'
import { PIECE_IMAGES } from '../../lib/chess'
import { cn } from '../../lib/cn'
import { colorStyle, nombre_casilla } from '../../lib/graphColoring'

type ColorBoardProps = {
  n: number
  /** colores[casilla] desde 1; null si todavía no hay solución (tablero vacío). */
  colores: number[] | null
  label: string
  /** Marca con una reina las casillas del color 1 (variante n-reinas). */
  queens?: boolean
  className?: string
}

/** Tablero n×n pintado según una coloración, con el número del color en cada casilla. */
export function ColorBoard({ n, colores, label, queens = false, className }: ColorBoardProps) {
  return (
    <div className={cn('rounded-xl bg-surface-container-high p-1.5 sm:p-2', className)}>
      {/* Contenedor de tamaño: la letra escala con el tablero, grande o en miniatura. */}
      <div className="[container-type:inline-size]">
        <div
          role="group"
          aria-label={label}
          className="grid aspect-square w-full select-none overflow-hidden rounded"
          style={{
            gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${n}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: n * n }, (_, square) => {
            const row = Math.floor(square / n)
            const column = square % n
            const dark = (row + column) % 2 === 1
            const color = colores?.[square]
            const queen = queens && color === 1
            const name = nombre_casilla(square, n)
            return (
              <div
                key={square}
                role="img"
                aria-label={color ? `${name}, color ${color}${queen ? ', reina' : ''}` : name}
                title={color ? `${name} · color ${color}` : name}
                className={cn(
                  'relative flex items-center justify-center',
                  !color && (dark ? 'bg-board-dark text-board-light' : 'bg-board-light text-board-dark'),
                  !!color && 'shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)]',
                )}
                style={color ? colorStyle(color) : undefined}
              >
                {column === 0 && (
                  <Coordinate n={n} className="left-[6%] top-[4%]">
                    {n - row}
                  </Coordinate>
                )}
                {row === n - 1 && (
                  <Coordinate n={n} className="bottom-[4%] right-[6%]">
                    {String.fromCharCode(97 + column)}
                  </Coordinate>
                )}
                {color && (
                  <span
                    aria-hidden="true"
                    className="font-display font-extrabold leading-none tabular"
                    style={{ fontSize: `calc(100cqw / ${n} * 0.42)` }}
                  >
                    {color}
                  </span>
                )}
                {queen && (
                  <img
                    src={PIECE_IMAGES.Q}
                    alt=""
                    draggable={false}
                    className="absolute right-[2%] top-[2%] size-[40%] drop-shadow-[0_1px_1px_rgba(0,0,0,0.6)]"
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Coordinate({ n, className, children }: { n: number; className: string; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={cn('absolute font-bold leading-none opacity-75', className)}
      style={{ fontSize: `max(6px, calc(100cqw / ${n} * 0.17))` }}
    >
      {children}
    </span>
  )
}
