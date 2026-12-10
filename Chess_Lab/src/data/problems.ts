import type { Problem, ProblemId } from './types'

export const PROBLEMS: Problem[] = [
  {
    id: 1,
    name: 'Problema 1',
    module: 'Módulo 01',
    track: 'Conjunto independiente máximo',
    status: 'draft',
    workspaceType: 'Tablero de 8×8',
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
      '¿Con cuántos colores se puede pintar el tablero sin que dos casillas que una reina conecta compartan color? Compara DSATUR con nuestra coloración por grupos.',
    algorithm: 'DSATUR vs. coloración por grupos',
  },
  {
    id: 3,
    name: 'Problema 3',
    module: 'Módulo 03',
    track: 'Problema del viajante de comercio (TSP)',
    status: 'draft',
    workspaceType: 'Tablero de 6×6 a 10×10 · hasta 12 destinos',
    summary:
      'Encuentra el recorrido de menor distancia Manhattan que visita cada destino exactamente una vez y regresa al inicio. Compara Backtracking con Ramificación y Poda mediante MST frente a nuestro Backtracking exhaustivo.',
    algorithm: 'Backtracking + Ramificación y Poda vs. Backtracking exhaustivo',
  },
]

export function getProblem(id: number): Problem | undefined {
  return PROBLEMS.find((problem) => problem.id === id)
}

export function problemPath(id: ProblemId): string {
  return `/retos/${id}`
}
