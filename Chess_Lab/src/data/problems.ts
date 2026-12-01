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
    track: 'Simulador interactivo',
    status: 'draft',
    workspaceType: 'Espacio de trabajo',
    summary:
      'Espacio reservado para simulación y visualización sobre el tablero 8×8.',
  },
  {
    id: 3,
    name: 'Problema 3',
    module: 'Módulo 03',
    track: 'Algoritmos avanzados',
    status: 'draft',
    workspaceType: 'Plantilla vacía',
    summary:
      'Visualizador del tablero reservado para el desarrollo del algoritmo 3.',
  },
]

export function getProblem(id: number): Problem | undefined {
  return PROBLEMS.find((problem) => problem.id === id)
}

export function problemPath(id: ProblemId): string {
  return `/retos/${id}`
}
