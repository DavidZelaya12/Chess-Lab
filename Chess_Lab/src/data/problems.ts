import type { Problem, ProblemId } from './types'

const DEFINITION_SLOTS = [
  {
    title: 'Objetivo',
    hint: 'Qué debe encontrar o demostrar el algoritmo sobre el tablero.',
  },
  {
    title: 'Entradas y salidas',
    hint: 'Datos de partida (tamaño, casilla de origen, piezas) y resultado esperado.',
  },
  {
    title: 'Restricciones',
    hint: 'Condiciones de frontera, reglas de transición y límites de búsqueda.',
  },
]

export const PROBLEMS: Problem[] = [
  {
    id: 1,
    name: 'Problema 1',
    module: 'Módulo 01',
    track: 'Equipo · Plantilla',
    status: 'draft',
    statusLabel: 'Boceto inicial',
    workspaceType: 'Plantilla de trabajo',
    summary:
      'Plantilla de trabajo interactiva lista para implementación y visualización.',
    definitionPlaceholder:
      'Espacio para la descripción teórica, los objetivos del algoritmo y las entradas y salidas esperadas.',
    definitionSlots: DEFINITION_SLOTS,
  },
  {
    id: 2,
    name: 'Problema 2',
    module: 'Módulo 02',
    track: 'Simulador interactivo',
    status: 'draft',
    statusLabel: 'Boceto / borrador',
    workspaceType: 'Espacio de trabajo',
    summary:
      'Espacio reservado para simulación y visualización sobre el tablero 8×8.',
    definitionPlaceholder:
      'Espacio reservado para definir la formulación del problema 2, las condiciones de frontera y las reglas de transición.',
    definitionSlots: DEFINITION_SLOTS,
  },
  {
    id: 3,
    name: 'Problema 3',
    module: 'Módulo 03',
    track: 'Algoritmos avanzados',
    status: 'draft',
    statusLabel: 'Boceto inicial de equipo',
    workspaceType: 'Plantilla vacía',
    summary:
      'Visualizador del tablero reservado para el desarrollo del algoritmo 3.',
    definitionPlaceholder:
      'Espacio para documentar las hipótesis, la función objetivo y las restricciones del problema 3.',
    definitionSlots: DEFINITION_SLOTS,
  },
]

export function getProblem(id: number): Problem | undefined {
  return PROBLEMS.find((problem) => problem.id === id)
}

export function problemPath(id: ProblemId): string {
  return `/retos/${id}`
}
