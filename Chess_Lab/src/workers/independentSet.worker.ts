/// <reference lib="webworker" />
/**
 * Corre el problema 1 fuera del hilo principal para que la página no se
 * congele mientras los algoritmos exploran. Cancelar = terminar el worker.
 */
import {
  construir_grafo,
  resolver_exacto,
} from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import { resolver_comunidad } from '../../../algoritmos/conjunto_independiente/algoritmo_comunidad.ts'
import {
  ALGORITHMS,
  type Algorithm,
  type Resultado,
  type SolveMessage,
  type SolveRequest,
} from '../lib/independentSet'

const scope = self as unknown as DedicatedWorkerGlobalScope
const send = (message: SolveMessage) => scope.postMessage(message)

scope.onmessage = (event: MessageEvent<SolveRequest>) => {
  const { n, piezas, modo, limiteMs } = event.data

  const inicio = performance.now()
  const grafo = construir_grafo(n, piezas)
  send({
    type: 'grafo',
    nodos: grafo.nodos.length,
    aristas: grafo.aristas,
    construccionMs: performance.now() - inicio,
  })

  const resolver: Record<Algorithm, () => Resultado> = {
    comunidad: () => resolver_comunidad(grafo, { limiteMs }),
    nuestro: () => resolver_exacto(grafo, { limiteMs }),
  }
  for (const algoritmo of ALGORITHMS) {
    if (modo === 'ambos' || modo === algoritmo) {
      send({ type: 'resultado', algoritmo, resultado: resolver[algoritmo]() })
    }
  }
  send({ type: 'fin' })
}
