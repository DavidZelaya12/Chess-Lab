/// <reference lib="webworker" />
/**
 * Corre el problema 2 fuera del hilo principal para que la página no se
 * congele mientras los algoritmos exploran. Cancelar = terminar el worker.
 */
import { resolver_dsatur } from '../../../algoritmos/coloracion_grafos/algoritmo_comunidad.ts'
import {
  resolver_dsatur_ba,
  resolver_reinas_ba,
} from '../../../algoritmos/coloracion_grafos/coloracion_grafos.ts'
import {
  construir_grafo_reinas,
  verificar_coloracion,
} from '../../../algoritmos/coloracion_grafos/grafo.ts'
import {
  ALGORITHMS,
  type Algorithm,
  type ColoringResult,
  type SolveMessage,
  type SolveRequest,
} from '../lib/graphColoring'

const scope = self as unknown as DedicatedWorkerGlobalScope
const send = (message: SolveMessage) => scope.postMessage(message)

scope.onmessage = (event: MessageEvent<SolveRequest>) => {
  const { n, modo, limiteNodos, usarClique } = event.data

  const inicio = performance.now()
  const grafo = construir_grafo_reinas(n)
  send({
    type: 'grafo',
    vertices: grafo.vecinos.length,
    aristas: grafo.aristas,
    construccionMs: performance.now() - inicio,
  })

  const opciones = { limiteNodos, usarClique }
  const resolver: Record<Algorithm, () => Omit<ColoringResult, 'verificacion'>> = {
    // DSATUR no busca ni calcula cota: nunca demuestra el óptimo.
    dsatur: () => ({
      ...resolver_dsatur(grafo),
      cotaInferior: null,
      demostracion: 'no_demostrado',
      alcance: null,
    }),
    dsatur_ba: () => resolver_dsatur_ba(grafo, opciones),
    n_reinas: () => resolver_reinas_ba(grafo, opciones),
  }

  for (const algoritmo of ALGORITHMS) {
    if (modo !== 'comparar' && modo !== algoritmo) continue
    const resultado = resolver[algoritmo]()
    send({
      type: 'resultado',
      algoritmo,
      resultado: { ...resultado, verificacion: verificar_coloracion(grafo, resultado.colores) },
    })
  }
  send({ type: 'fin' })
}
