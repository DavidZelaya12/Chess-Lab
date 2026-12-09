/**
 * Puente entre la UI y el algoritmo del problema 1, que vive aislado (sin UI)
 * en `algoritmos/conjunto_independiente/`.
 */
import type { Resultado, TipoPieza } from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import type { PieceCode } from './chess'

export {
  ataca,
  en_conflicto,
  nombre_casilla,
  verificar,
  type Colocacion,
  type Resultado,
  type TipoPieza,
  type Verificacion,
} from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'

/**
 * - comunidad: clique máximo de Tomita y Seki (MCQ), versión aprobada por la comunidad.
 * - nuestro: nuestro algoritmo, backtracking por casillas con poda.
 */
export type Algorithm = 'comunidad' | 'nuestro'
export type SolveMode = Algorithm | 'ambos'

export const ALGORITHM_INFO: Record<Algorithm, { name: string; detail: string }> = {
  comunidad: {
    name: 'Algoritmo de la comunidad',
    detail: 'Clique máximo de Tomita y Seki (MCQ) · O(2^V)',
  },
  nuestro: {
    name: 'Nuestro algoritmo',
    detail: 'Backtracking por casillas con poda · O(6^(n²))',
  },
}

/** Orden de ejecución y de las tarjetas. */
export const ALGORITHMS: Algorithm[] = ['comunidad', 'nuestro']

/**
 * Mejor resultado disponible de los dos algoritmos. `garantizado` indica que
 * al menos uno terminó, así que su número es el óptimo.
 */
export function bestResult(
  results: Partial<Record<Algorithm, Resultado>>,
): { piezas: number; garantizado: boolean } | null {
  const done = ALGORITHMS.map((id) => results[id]).filter((r): r is Resultado => !!r)
  if (done.length === 0) return null
  const complete = done.find((r) => r.completo)
  if (complete) return { piezas: complete.colocadas.length, garantizado: true }
  return { piezas: Math.max(...done.map((r) => r.colocadas.length)), garantizado: false }
}

export type SolveRequest = {
  n: number
  piezas: TipoPieza[]
  modo: SolveMode
  limiteMs: number
}

export type GraphStats = { nodos: number; aristas: number; construccionMs: number }

export type SolveMessage =
  | ({ type: 'grafo' } & GraphStats)
  | { type: 'resultado'; algoritmo: Algorithm; resultado: Resultado }
  | { type: 'fin' }

export type PieceCounts = Record<TipoPieza, number>

export type ManualPiece = { tipo: TipoPieza; casilla: number }

export const PIECE_TYPES: { tipo: TipoPieza; code: PieceCode; singular: string; plural: string }[] = [
  { tipo: 'reina', code: 'Q', singular: 'Reina', plural: 'Reinas' },
  { tipo: 'torre', code: 'R', singular: 'Torre', plural: 'Torres' },
  { tipo: 'alfil', code: 'B', singular: 'Alfil', plural: 'Alfiles' },
  { tipo: 'caballo', code: 'N', singular: 'Caballo', plural: 'Caballos' },
  { tipo: 'rey', code: 'K', singular: 'Rey', plural: 'Reyes' },
]

export const PIECE_INFO = Object.fromEntries(PIECE_TYPES.map((p) => [p.tipo, p])) as Record<
  TipoPieza,
  (typeof PIECE_TYPES)[number]
>

export const BOARD_SIZES = [4, 5, 6, 7, 8, 9, 10]
export const MAX_PER_TYPE = 10
export const MAX_TOTAL = 20
/** Límite de tiempo de cada algoritmo en la UI. */
export const EXACT_LIMIT_MS = 30_000

/** 13 piezas en 8×8: caben todas y ambos algoritmos terminan en menos de un segundo. */
export const DEFAULT_COUNTS: PieceCounts = { reina: 2, torre: 3, alfil: 3, caballo: 3, rey: 2 }

/** Lista de piezas en orden fijo (reinas, torres, alfiles, caballos, reyes). */
export function buildPieces(counts: PieceCounts): TipoPieza[] {
  return PIECE_TYPES.flatMap(({ tipo }) => Array<TipoPieza>(counts[tipo]).fill(tipo))
}

/** Índice de la primera pieza de cada tipo dentro de `buildPieces`. */
export function firstIndexByType(counts: PieceCounts): Record<TipoPieza, number> {
  let next = 0
  const result = {} as Record<TipoPieza, number>
  for (const { tipo } of PIECE_TYPES) {
    result[tipo] = next
    next += counts[tipo]
  }
  return result
}

export function totalPieces(counts: PieceCounts): number {
  return PIECE_TYPES.reduce((sum, { tipo }) => sum + counts[tipo], 0)
}

/**
 * Traslada casillas de un tablero n×n a otro tamaño conservando su nombre
 * algebraico (a1 sigue siendo a1). Descarta las que quedan fuera.
 */
export function remapSquare(casilla: number, from: number, to: number): number | null {
  const column = casilla % from
  const rankFromBottom = from - 1 - Math.floor(casilla / from)
  if (column >= to || rankFromBottom >= to) return null
  return (to - 1 - rankFromBottom) * to + column
}

/** Identifica una configuración para saber si un resultado sigue vigente. */
export function configKey(n: number, counts: PieceCounts): string {
  return JSON.stringify([n, buildPieces(counts)])
}
