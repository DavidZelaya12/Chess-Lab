/// <reference lib="webworker" />
/**
 * Corre el problema 2 fuera del hilo principal para que la página no se
 * congele mientras los algoritmos exploran. Cancelar = terminar el worker.
 */
import { resolver_dsatur } from '../../../algoritmos/coloracion_grafos/algoritmo_comunidad.ts'
import { resolver_por_grupos } from '../../../algoritmos/coloracion_grafos/coloracion_grafos.ts'
import {
  clique_golosa,
  construir_grafo_reinas,
  verificar_coloracion,
} from '../../../algoritmos/coloracion_grafos/grafo.ts'
import {
  ALGORITHMS,
  type SolveMessage,
  type SolveRequest,
} from '../lib/graphColoring'

const scope = self as unknown as DedicatedWorkerGlobalScope
const send = (message: SolveMessage) => scope.postMessage(message)

scope.onmessage = (event: MessageEvent<SolveRequest>) => {
  const { n, modo } = event.data

  const inicio = performance.now()
  const grafo = construir_grafo_reinas(n)
  send({
    type: 'grafo',
    vertices: grafo.vecinos.length,
    aristas: grafo.aristas,
    construccionMs: performance.now() - inicio,
  })

  // La cota inferior es la misma para los dos algoritmos: depende solo del grafo.
  const cotaInferior = clique_golosa(grafo).length
  const resolver = { dsatur: resolver_dsatur, por_grupos: resolver_por_grupos }

  for (const algoritmo of ALGORITHMS) {
    if (modo !== 'comparar' && modo !== algoritmo) continue
    const resultado = resolver[algoritmo](grafo)
    send({
      type: 'resultado',
      algoritmo,
      resultado: {
        ...resultado,
        cotaInferior,
        verificacion: verificar_coloracion(grafo, resultado.colores),
      },
    })
  }
  send({ type: 'fin' })
}
