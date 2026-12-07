/// <reference lib="webworker" />
/**
 * =============================================================================
 *  PROBLEMA 3 · Web Worker del TSP
 * =============================================================================
 *
 *  Ejecuta los algoritmos fuera del hilo principal para evitar que la
 *  interfaz se congele durante los cálculos.
 *
 *  Responsabilidades:
 *  - Recibir la instancia del TSP.
 *  - Ejecutar Held-Karp o Ramificación y Poda.
 *  - Verificar los recorridos obtenidos.
 *  - Enviar los resultados a React.
 *
 *  Cancelar un cálculo = terminar el Web Worker.
 * =============================================================================
 */

import { resolver_held_karp } from '../../../algoritmos/tsp/algoritmo_comunidad.ts'
import { resolver_ramificacion_poda } from '../../../algoritmos/tsp/viajante_de_comercio.ts'
import { verificar_resultado } from '../../../algoritmos/tsp/tsp.ts'

import {
  ALGORITHMS,
  type Algorithm,
  type ResultadoTSP,
  type SolveMessage,
  type SolveRequest,
  type TspSolverResult,
} from '../lib/tsp'

const scope = self as unknown as DedicatedWorkerGlobalScope

/** Envía un mensaje a la interfaz. */
const send = (message: SolveMessage) => {
  scope.postMessage(message)
}

scope.onmessage = (event: MessageEvent<SolveRequest>) => {
  const { instancia, modo } = event.data

  /**
   * Relaciona cada algoritmo con su función correspondiente.
   *
   * Ambos reciben exactamente la misma instancia.
   * Cada uno conserva su propia implementación independiente.
   */
  const resolver: Record<Algorithm, () => ResultadoTSP> = {
    comunidad: () => resolver_held_karp(instancia),
    nuestro: () => resolver_ramificacion_poda(instancia),
  }

  try {
    // Ejecutar los algoritmos según el modo seleccionado.
    for (const algoritmo of ALGORITHMS) {
      if (modo !== 'ambos' && modo !== algoritmo) continue

      // Resolver la instancia con el algoritmo correspondiente.
      const resultado = resolver[algoritmo]()

      // Comprobar que la ruta visite todos los destinos y regrese al inicio.
      const verificacion = verificar_resultado(instancia, resultado)

      if (!verificacion.valida) {
        throw new Error(
          `El algoritmo ${algoritmo} produjo una ruta inválida: ${verificacion.errores.join('; ')}`,
        )
      }

      const resultadoVerificado: TspSolverResult = {
        ...resultado,
        verificacion,
      }

      // Enviar el resultado a React.
      send({
        type: 'resultado',
        algoritmo,
        resultado: resultadoVerificado,
      })
    }

    // Indicar que terminaron todos los cálculos.
    send({ type: 'fin' })
  } catch (error) {
    send({
      type: 'error',
      mensaje:
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al resolver el TSP.',
    })
  }
}
