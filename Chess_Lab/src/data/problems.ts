import type { Problem, ProblemId } from './types'

export const PROBLEMS: Problem[] = [
  {
    id: 1,
    name: 'Problema 1',
    module: 'Módulo 01',
    track: 'Conjunto independiente máximo',
    status: 'draft',
    workspaceType: 'Tablero de 4×4 a 10×10',
    summary:
      '¿Cuántas piezas de un set mezclado caben en el tablero sin que ninguna ataque a otra? Compara el algoritmo de la comunidad con el nuestro.',
    algorithm: 'Comunidad (MCQ) vs. nuestro backtracking',
  },
  {
    id: 2,
    name: 'Problema 2',
    module: 'Módulo 02',
    track: 'Coloración de grafos',
    status: 'draft',
    workspaceType: 'Tablero de 5×5 a 10×10',
    summary:
      '¿Con cuántos colores se puede pintar el tablero sin que dos casillas que una reina conecta compartan color? Compara DSATUR con nuestro DSATUR-BA y su variante de n reinas.',
    algorithm: 'DSATUR vs. DSATUR-BA y variante n-reinas',
  },
  {
    id: 3,
    name: 'Problema 3',
    module: 'Módulo 03',
    track: 'Problema del viajante de comercio (TSP)',
    status: 'draft',
    workspaceType: 'Tablero de ajedrez 8×8 · hasta 10 destinos',
    summary:
      'Encuentra el recorrido de menor distancia Manhattan que visita cada destino exactamente una vez y regresa al inicio. Compara Held-Karp con Ramificación y Poda.',
    algorithm: 'Held-Karp vs. Ramificación y Poda',
  },
]

export function getProblem(id: number): Problem | undefined {
  return PROBLEMS.find((problem) => problem.id === id)
}

export function problemPath(id: ProblemId): string {
  return `/retos/${id}`
}
