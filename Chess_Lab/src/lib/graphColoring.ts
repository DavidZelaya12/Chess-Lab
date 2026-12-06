/**
 * Puente entre la UI y los algoritmos del problema 2, que viven aislados (sin
 * UI) en `algoritmos/coloracion_grafos/`.
 */
import type {
  Alcance,
  Demostracion,
} from '../../../algoritmos/coloracion_grafos/coloracion_grafos.ts'
import type {
  ResultadoColoracion,
  VerificacionColoracion,
} from '../../../algoritmos/coloracion_grafos/grafo.ts'

export type { Alcance, Demostracion, VerificacionColoracion }
export { nombre_casilla } from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'

/**
 * - dsatur: DSATUR original (Brélaz), la referencia de la comunidad.
 * - dsatur_ba: nuestro algoritmo, DSATUR con retroceso acotado.
 * - n_reinas: variante donde el color 1 es una solución de las n reinas.
 */
export type Algorithm = 'dsatur' | 'dsatur_ba' | 'n_reinas'
export type SolveMode = Algorithm | 'comparar'

export const ALGORITHM_INFO: Record<Algorithm, { name: string; detail: string }> = {
  dsatur: { name: 'DSATUR', detail: 'Algoritmo de la comunidad: voraz por saturación · O(V² + E)' },
  dsatur_ba: { name: 'DSATUR-BA', detail: 'Nuestro algoritmo: clique inicial y retroceso con presupuesto L' },
  n_reinas: { name: 'Variante n-reinas', detail: 'El color 1 es una solución de las n reinas, luego retroceso' },
}

/** Orden de ejecución, de los botones y de las columnas. */
export const ALGORITHMS: Algorithm[] = ['dsatur', 'dsatur_ba', 'n_reinas']

export type ColoringResult = ResultadoColoracion & {
  /** LB; null en DSATUR, que no calcula cota inferior. */
  cotaInferior: number | null
  demostracion: Demostracion
  /** null en DSATUR, que no demuestra nada. */
  alcance: Alcance | null
  verificacion: VerificacionColoracion
}

export const DEMOSTRACION_INFO: Record<Demostracion, string> = {
  mejor_igual_LB: 'Óptimo: la solución alcanza la cota inferior.',
  busqueda_agotada: 'Se recorrió todo el árbol sin agotar el presupuesto.',
  no_demostrado: 'No se demostró que sea el óptimo.',
}

export const ALCANCE_INFO: Record<Alcance, string> = {
  global: 'Vale para cualquier coloración del tablero.',
  reinas_fijas: 'Solo vale con esa solución de n reinas como color 1.',
}

/** ¿El número de colores está demostrado como óptimo de todo el tablero? */
export function isOptimal(result: ColoringResult): boolean {
  return result.demostracion !== 'no_demostrado' && result.alcance === 'global'
}

export type Config = {
  n: number
  algoritmo: Algorithm
  /** Presupuesto L de nodos. */
  limiteNodos: number
  usarClique: boolean
}

export const DEFAULT_CONFIG: Config = { n: 8, algoritmo: 'dsatur_ba', limiteNodos: 20_000, usarClique: true }

export const BOARD_SIZES = [5, 6, 7, 8, 9, 10]
export const LIMIT_PRESETS = [1_000, 20_000, 100_000, 1_000_000]
export const MAX_LIMIT = 100_000_000

export type SolveRequest = {
  n: number
  modo: SolveMode
  limiteNodos: number
  usarClique: boolean
}

export type GraphStats = { vertices: number; aristas: number; construccionMs: number }

export type SolveMessage =
  | ({ type: 'grafo' } & GraphStats)
  | { type: 'resultado'; algoritmo: Algorithm; resultado: ColoringResult }
  | { type: 'fin' }

/**
 * Identifica los parámetros de un cálculo para saber si sus resultados siguen
 * vigentes. El algoritmo no entra: cada uno guarda su propio resultado.
 */
export function configKey({ n, limiteNodos, usarClique }: Config): string {
  return JSON.stringify([n, limiteNodos, usarClique])
}

/**
 * Paleta de las clases de color: tonos separados y, para cada uno, el texto
 * (claro u oscuro) que se lee encima. El número de la casilla evita depender
 * solo del color.
 */
const PALETTE: { background: string; text: string }[] = [
  { background: '#f2c14e', text: '#14120f' },
  { background: '#2f6fdf', text: '#ffffff' },
  { background: '#c93a2e', text: '#ffffff' },
  { background: '#3cb44b', text: '#14120f' },
  { background: '#8e44ad', text: '#ffffff' },
  { background: '#42d4f4', text: '#14120f' },
  { background: '#f58231', text: '#14120f' },
  { background: '#f032e6', text: '#14120f' },
  { background: '#bfef45', text: '#14120f' },
  { background: '#fabed4', text: '#14120f' },
  { background: '#14746f', text: '#ffffff' },
  { background: '#dcbeff', text: '#14120f' },
  { background: '#8a5a2b', text: '#ffffff' },
  { background: '#f4f1de', text: '#14120f' },
  { background: '#1f2a6b', text: '#ffffff' },
  { background: '#9a9a9a', text: '#14120f' },
]

/** Estilo del color número `color` (desde 1). Si hubiera más de 16, se repite. */
export function colorStyle(color: number): { backgroundColor: string; color: string } {
  const { background, text } = PALETTE[(color - 1) % PALETTE.length]
  return { backgroundColor: background, color: text }
}
