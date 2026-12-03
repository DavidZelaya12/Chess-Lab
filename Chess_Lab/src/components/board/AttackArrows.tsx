import { useEffect, useId, useState } from 'react'
import type { Attack } from '../../lib/attacks'
import { cn } from '../../lib/cn'

/** Con más flechas que esto, se ven tenues salvo las de la pieza señalada. */
const CLUTTER_LIMIT = 8
const HEAD_LENGTH = 0.32
const HEAD_WIDTH = 0.36
/** Cuánto se separan los extremos del centro de la casilla. */
const END_GAP = 0.3
const START_GAP = 0.22
/** Tiempo que se mantiene una flecha que desaparece (se desvanece). */
const LEAVE_MS = 160
const NO_ARROWS: Attack[] = []

type Point = [number, number]

type AttackArrowsProps = {
  n: number
  attacks: Attack[]
  /** Casilla señalada (cursor o foco): resalta sus flechas. */
  focus: number | null
  /** Si cambia, las flechas anteriores desaparecen sin animación. */
  viewKey: string
}

/** Flechas que se acaban de resolver, para desvanecerlas en vez de cortarlas. */
function useLeavingArrows(attacks: Attack[], viewKey: string): Attack[] {
  const signature = `${viewKey}|${attacks.map((a) => a.id).join(',')}`
  const [snapshot, setSnapshot] = useState({ signature, viewKey, attacks })
  const [leaving, setLeaving] = useState<Attack[]>(NO_ARROWS)

  if (snapshot.signature !== signature) {
    const current = new Set(attacks.map((a) => a.id))
    setLeaving(snapshot.viewKey === viewKey ? snapshot.attacks.filter((a) => !current.has(a.id)) : NO_ARROWS)
    setSnapshot({ signature, viewKey, attacks })
  }

  useEffect(() => {
    if (leaving.length === 0) return
    const timer = setTimeout(() => setLeaving(NO_ARROWS), LEAVE_MS)
    return () => clearTimeout(timer)
  }, [leaving])

  return leaving
}

/** Capa SVG con una unidad por casilla: flechas del atacante al atacado. */
export function AttackArrows({ n, attacks, focus, viewKey }: AttackArrowsProps) {
  const leaving = useLeavingArrows(attacks, viewKey)
  if (attacks.length === 0 && leaving.length === 0) return null
  const crowded = attacks.length > CLUTTER_LIMIT
  const touches = (attack: Attack) => focus !== null && (attack.from === focus || attack.to === focus)
  const anyFocused = attacks.some(touches)

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${n} ${n}`}
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {attacks.map((attack) => {
        const highlighted = touches(attack)
        const dim = anyFocused ? !highlighted : crowded
        return (
          <Arrow
            key={attack.id}
            n={n}
            attack={attack}
            className={cn(
              'transition-opacity duration-150',
              dim ? 'opacity-25' : 'opacity-90',
              highlighted && 'opacity-100',
            )}
          />
        )
      })}
      {leaving.map((attack) => (
        <Arrow key={`fuera-${attack.id}`} n={n} attack={attack} className="arrow-leave opacity-90" />
      ))}
    </svg>
  )
}

function Arrow({ n, attack, className }: { n: number; attack: Attack; className?: string }) {
  const maskId = useId()
  const points = arrowPoints(n, attack)
  const start = points[0]
  const end = points[points.length - 1]
  const gaps = crossings(n, attack)

  return (
    <g data-arrow={attack.id} className={cn('text-danger', className)}>
      {gaps.length > 0 && (
        // Oculta la línea sólida donde cruza otras piezas; ahí va punteada.
        <mask id={maskId} maskUnits="userSpaceOnUse" x={-1} y={-1} width={n + 2} height={n + 2}>
          <rect x={-1} y={-1} width={n + 2} height={n + 2} fill="white" />
          {gaps.map(([a, b], i) => (
            <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="black" strokeWidth={0.4} />
          ))}
        </mask>
      )}
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.12}
        strokeLinecap="round"
        strokeLinejoin="round"
        mask={gaps.length > 0 ? `url(#${maskId})` : undefined}
        className="arrow-line"
      />
      {gaps.map(([a, b], i) => (
        <g key={i} className="arrow-gap">
          {/* Halo claro para que el tramo punteado se lea sobre la pieza. */}
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke="white"
            strokeOpacity={0.75}
            strokeWidth={0.17}
            strokeLinecap="round"
          />
          <line
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke="currentColor"
            strokeWidth={0.1}
            strokeDasharray="0.13 0.09"
          />
        </g>
      ))}
      <polygon points={head(points[points.length - 2], end)} fill="currentColor" className="arrow-head" />
      {attack.mutual && <polygon points={head(points[1], start)} fill="currentColor" className="arrow-head" />}
    </g>
  )
}

/** Puntos de la flecha: recta para piezas de línea y rey; en L para el caballo. */
function arrowPoints(n: number, { from, to, tipo, mutual }: Attack): Point[] {
  const center = (square: number): Point => [(square % n) + 0.5, Math.floor(square / n) + 0.5]
  const a = center(from)
  const b = center(to)
  const path: Point[] = [a]
  if (tipo === 'caballo') {
    // Primero el tramo de dos casillas y luego el de una.
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    path.push(Math.abs(dx) > Math.abs(dy) ? [b[0], a[1]] : [a[0], b[1]])
  }
  path.push(b)

  // Recorta los extremos para que la flecha no tape las piezas; la punta ocupa el final.
  path[path.length - 1] = shorten(path[path.length - 1], path[path.length - 2], END_GAP + HEAD_LENGTH * 0.9)
  path[0] = shorten(path[0], path[1], mutual ? END_GAP + HEAD_LENGTH * 0.9 : START_GAP)
  return path
}

/**
 * Tramos de la flecha que pasan sobre otra pieza: desde que entra en su casilla
 * hasta que sale, sobre la recta entre los centros de atacante y atacado.
 */
function crossings(n: number, { from, to, through }: Attack): [Point, Point][] {
  if (through.length === 0) return []
  const center = (square: number): Point => [(square % n) + 0.5, Math.floor(square / n) + 0.5]
  const a = center(from)
  const b = center(to)
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  const ux = (b[0] - a[0]) / length
  const uy = (b[1] - a[1]) / length
  // Distancia del centro al borde de la casilla en esta dirección.
  const half = 0.5 / Math.max(Math.abs(ux), Math.abs(uy))
  return through.map((square) => {
    const c = center(square)
    return [
      [c[0] - ux * half, c[1] - uy * half],
      [c[0] + ux * half, c[1] + uy * half],
    ]
  })
}

/** Mueve `point` hacia `toward` una distancia `by`. */
function shorten(point: Point, toward: Point, by: number): Point {
  const dx = toward[0] - point[0]
  const dy = toward[1] - point[1]
  const length = Math.hypot(dx, dy) || 1
  return [point[0] + (dx / length) * by, point[1] + (dy / length) * by]
}

/** Triángulo de la punta, a continuación de `tip` en la dirección `from → tip`. */
function head(from: Point, tip: Point): string {
  const dx = tip[0] - from[0]
  const dy = tip[1] - from[1]
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length
  const end: Point = [tip[0] + ux * HEAD_LENGTH, tip[1] + uy * HEAD_LENGTH]
  const back: Point = [tip[0] - ux * HEAD_LENGTH * 0.1, tip[1] - uy * HEAD_LENGTH * 0.1]
  const left: Point = [back[0] - uy * (HEAD_WIDTH / 2), back[1] + ux * (HEAD_WIDTH / 2)]
  const right: Point = [back[0] + uy * (HEAD_WIDTH / 2), back[1] - ux * (HEAD_WIDTH / 2)]
  return [end, left, right].map((p) => p.map((v) => v.toFixed(3)).join(',')).join(' ')
}
