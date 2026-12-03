import { useEffect, useState } from 'react'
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
  /** Pieza fantasma (vista previa): cómo quedaría al colocarla aquí. */
  ghost?: { piece: PieceCode; conflict: boolean }
  /** Marca de vista previa: casilla atacada vacía (punto) u ocupada (anillo rojo). */
  marker?: 'dot' | 'threat'
  /** Casilla destacada (p. ej. el último movimiento del paso a paso). */
  highlight?: boolean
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
  /**
   * Cambia cuando cambia lo que se ve (otra vista u otro tamaño): las piezas
   * entran de nuevo y no se animan salidas ni choques de la vista anterior.
   */
  viewKey?: string
  /** Se acaba de llegar al óptimo: el tablero brilla una vez. */
  celebrate?: boolean
  /** Casilla bajo el cursor o con el foco del teclado (no táctil), o null. */
  onHover?: (square: number | null) => void
  className?: string
}

/** Miniaturas visibles en la esquina; el resto se resume en “+N”. */
const MAX_BADGES = 2
const NO_ATTACKS: Attack[] = []
/** Duración de los efectos de un cambio (salidas, ondas y sacudidas). */
const FX_MS = 500

type Fx = {
  /** Casillas que acaban de recibir una pieza. */
  added: Set<number>
  /** Piezas implicadas en un ataque nuevo. */
  shaking: Set<number>
  /** Piezas que se acaban de quitar (se animan al salir). */
  leaving: Map<number, PieceCode>
}
const NO_FX: Fx = { added: new Set(), shaking: new Set(), leaving: new Map() }

/** Compara con el render anterior para saber qué animar. */
function useBoardFx(cells: LabCell[], attacks: Attack[], viewKey: string): Fx {
  const signature = `${viewKey}|${cells.map((c) => c.piece ?? '').join('')}|${attacks.map((a) => a.id).join(',')}`
  const [snapshot, setSnapshot] = useState({ signature, viewKey, cells, attacks })
  const [fx, setFx] = useState<Fx>(NO_FX)

  if (snapshot.signature !== signature) {
    if (snapshot.viewKey === viewKey) {
      const next: Fx = { added: new Set(), shaking: new Set(), leaving: new Map() }
      cells.forEach((cell, square) => {
        const before = snapshot.cells[square]?.piece
        if (cell.piece && !before) next.added.add(square)
        if (!cell.piece && before) next.leaving.set(square, before)
      })
      const known = new Set(snapshot.attacks.map((a) => a.id))
      for (const attack of attacks) {
        if (known.has(attack.id)) continue
        next.shaking.add(attack.from)
        next.shaking.add(attack.to)
      }
      setFx(next)
    } else {
      setFx(NO_FX)
    }
    setSnapshot({ signature, viewKey, cells, attacks })
  }

  useEffect(() => {
    if (fx === NO_FX) return
    const timer = setTimeout(() => setFx(NO_FX), FX_MS)
    return () => clearTimeout(timer)
  }, [fx])

  return fx
}

/** Tablero n×n del laboratorio: piezas y conflictos. */
export function LabBoard({
  n,
  cells,
  label,
  onSquareClick,
  attacks = NO_ATTACKS,
  viewKey = '',
  celebrate = false,
  onHover,
  className,
}: LabBoardProps) {
  const interactive = Boolean(onSquareClick)
  const [focus, setFocus] = useState<number | null>(null)
  const boardKey = `${viewKey}-${n}`
  const fx = useBoardFx(cells, attacks, boardKey)
  const point = (square: number | null, pointerType?: string) => {
    setFocus(square)
    // En táctil no hay “pasar por encima”: tocar ya coloca la pieza.
    onHover?.(pointerType === 'touch' ? null : square)
  }
  const coordSize = n > 8 ? 'text-[clamp(6px,1.3vw,10px)]' : 'text-[clamp(7px,1.6vw,11px)]'

  return (
    <div className={cn('rounded-xl bg-surface-container-high p-1.5 sm:p-2', className)}>
      <div className="relative rounded" onPointerLeave={() => point(null)}>
        {celebrate && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded motion-safe:animate-board-glow"
          />
        )}
        <div
          role="group"
          aria-label={label}
          onBlur={() => point(null)}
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
                {cell.highlight && <span aria-hidden="true" className="absolute inset-0 bg-board-active/60" />}
                {cell.conflict && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-[5%] rounded-sm border-[3px] border-danger bg-danger/25"
                  />
                )}
                {fx.added.has(square) && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-[8%] rounded-full bg-white motion-safe:animate-square-ripple motion-reduce:hidden"
                  />
                )}
                {cell.piece && (
                  <span
                    className={cn(
                      'relative flex size-[84%]',
                      fx.shaking.has(square) && 'motion-safe:animate-piece-shake',
                    )}
                  >
                    <img
                      key={`${boardKey}-${cell.piece}`}
                      src={PIECE_IMAGES[cell.piece]}
                      alt=""
                      draggable={false}
                      className="size-full drop-shadow-[0_2px_1px_rgba(0,0,0,0.35)] motion-safe:animate-piece-drop"
                    />
                  </span>
                )}
                {cell.marker === 'dot' && !cell.piece && (
                  <span aria-hidden="true" className="absolute size-[26%] rounded-full bg-black/25" />
                )}
                {cell.marker === 'threat' && (
                  <span aria-hidden="true" className="absolute inset-[4%] rounded-full border-[3px] border-danger/80" />
                )}
                {cell.ghost && !cell.piece && (
                  <img
                    src={PIECE_IMAGES[cell.ghost.piece]}
                    alt=""
                    draggable={false}
                    className={cn(
                      'relative size-[84%] opacity-50',
                      cell.ghost.conflict && 'drop-shadow-[0_0_4px_var(--color-danger)]',
                    )}
                  />
                )}
                {!cell.piece && fx.leaving.has(square) && (
                  <img
                    src={PIECE_IMAGES[fx.leaving.get(square)!]}
                    alt=""
                    draggable={false}
                    className="relative size-[84%] motion-safe:animate-piece-leave motion-reduce:hidden"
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
                  onPointerEnter={(event) => point(square, event.pointerType)}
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
                onPointerEnter={(event) => point(square, event.pointerType)}
                onFocus={(event) => {
                  // Solo el foco de teclado muestra la vista previa; el del clic o toque no.
                  if (event.currentTarget.matches(':focus-visible')) point(square)
                  else setFocus(square)
                }}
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
        <AttackArrows n={n} attacks={attacks} focus={focus} viewKey={boardKey} />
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
