/**
 * =============================================================================
 *  PROBLEMA 3 · Comunicación entre la interfaz y los algoritmos TSP
 * =============================================================================
 *
 *  Este archivo conecta los tipos del modelo matemático con React.
 *
 *  Define:
 *  - Los algoritmos disponibles.
 *  - Los modos de ejecución.
 *  - Los datos que recibe el Web Worker.
 *  - Los resultados que devuelve cada algoritmo.
 *  - Los mensajes de comunicación.
 * =============================================================================
 */

import type {
  InstanciaTSP,
  ResultadoTSP,
  VerificacionTSP,
} from '../../../algoritmos/tsp/tsp.ts'

export type {
  InstanciaTSP,
  ResultadoTSP,
  VerificacionTSP,
}

/** Algoritmos disponibles para resolver el TSP. */
export type Algorithm = 'comunidad' | 'nuestro'

/** Permite ejecutar un algoritmo o comparar ambos. */
export type SolveMode = Algorithm | 'ambos'

/** Orden de ejecución y presentación de los algoritmos. */
export const ALGORITHMS: Algorithm[] = ['comunidad', 'nuestro']

/** Información descriptiva de cada algoritmo. */
export const ALGORITHM_INFO: Record<
  Algorithm,
  { name: string; detail: string }
> = {
  comunidad: {
    name: 'Backtracking + Ramificación y Poda',
    detail:
      'Algoritmo de la comunidad: utiliza una cota inferior basada en MST para descartar rutas que no pueden mejorar la solución.',
  },
  nuestro: {
    name: 'Backtracking exhaustivo',
    detail:
      'Nuestro algoritmo: explora todas las permutaciones posibles sin utilizar poda, heurísticas ni programación dinámica.',
  },
}

/** Resultado de un algoritmo acompañado de la verificación de su ruta. */
export type TspSolverResult = ResultadoTSP & {
  verificacion: VerificacionTSP
}

/** Datos que recibe el Web Worker para resolver una instancia. */
export type SolveRequest = {
  instancia: InstanciaTSP
  modo: SolveMode
}

/** Mensajes que el Web Worker puede enviar a React. */
export type SolveMessage =
  | {
      type: 'resultado'
      algoritmo: Algorithm
      resultado: TspSolverResult
    }
  | {
      type: 'error'
      mensaje: string
    }
  | {
      type: 'fin'
    }

/**
 * Genera una clave para identificar una instancia.
 *
 * El orden de selección de los destinos no afecta al problema,
 * por lo que se ordenan antes de generar la clave.
 *
 * También se incluye el tamaño del tablero para diferenciar
 * instancias que utilizan dimensiones distintas.
 */
export function configKey(instancia: InstanciaTSP): string {
  const destinosOrdenados = [...instancia.destinos].sort((a, b) => a - b)

  return JSON.stringify([
    instancia.tamanoTablero ?? 8,
    instancia.inicio,
    destinosOrdenados,
  ])
}
