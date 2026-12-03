import { useEffect, useState } from 'react'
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
const LEAVE_MS = 220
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
  const points = arrowPoints(n, attack)
  const start = points[0]
  const end = points[points.length - 1]

  return (
    <g data-arrow={attack.id} className={cn('text-danger', className)}>
      <polyline
        points={points.map((p) => p.join(',')).join(' ')}
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.12}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="arrow-line"
      />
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
