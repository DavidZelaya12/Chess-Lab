/**
 * Puente entre la UI y los algoritmos del problema 2, que viven aislados (sin
 * UI) en `algoritmos/coloracion_grafos/`.
 */
import type {
  ResultadoColoracion,
  VerificacionColoracion,
} from '../../../algoritmos/coloracion_grafos/grafo.ts'

export type { VerificacionColoracion }
export { nombre_casilla } from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'

/**
 * - dsatur: DSATUR (Brélaz), la referencia de la comunidad.
 * - por_grupos: nuestro algoritmo, que arma un color completo cada vez.
 */
export type Algorithm = 'dsatur' | 'por_grupos'
export type SolveMode = Algorithm | 'comparar'

export const ALGORITHM_INFO: Record<Algorithm, { name: string; detail: string }> = {
  dsatur: { name: 'DSATUR', detail: 'Algoritmo de la comunidad: voraz por saturación · O(V² + E)' },
  por_grupos: { name: 'Por grupos', detail: 'Nuestro algoritmo: arma un color completo cada vez · O(V³)' },
}

/** Orden de ejecución, de los botones y de las columnas. */
export const ALGORITHMS: Algorithm[] = ['dsatur', 'por_grupos']

export type ColoringResult = ResultadoColoracion & {
  /** Tamaño de una clique del grafo: ninguna coloración usa menos colores. */
  cotaInferior: number
  verificacion: VerificacionColoracion
}

/** El óptimo queda demostrado cuando los colores alcanzan la cota inferior. */
export function isOptimal(result: ColoringResult): boolean {
  return result.numColores === result.cotaInferior
}

export type Config = { n: number; algoritmo: Algorithm }

export const DEFAULT_CONFIG: Config = { n: 8, algoritmo: 'por_grupos' }

export const BOARD_SIZES = [5, 6, 7, 8, 9, 10]

export type SolveRequest = { n: number; modo: SolveMode }

export type GraphStats = { vertices: number; aristas: number; construccionMs: number }

export type SolveMessage =
  | ({ type: 'grafo' } & GraphStats)
  | { type: 'resultado'; algoritmo: Algorithm; resultado: ColoringResult }
  | { type: 'fin' }

/**
 * Identifica los parámetros de un cálculo para saber si sus resultados siguen
 * vigentes. El algoritmo no entra: cada uno guarda su propio resultado.
 */
export function configKey({ n }: Config): string {
  return String(n)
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
