/**
 * Versión trazable de NUESTRO algoritmo (`resolver_exacto`) para el modo paso
 * a paso. Es un generador que repite exactamente la misma búsqueda (mismo
 * recorrido de casillas, mismo orden de piezas y misma poda) y emite un evento
 * en cada decisión. La versión del informe no se toca: esta solo sirve para
 * mostrar cómo busca. Al terminar da el mismo óptimo y el mismo número de pasos.
 */
import {
  agrupar_por_tipo,
  type Grafo,
  type TipoPieza,
} from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import {
  compatibles,
  conjunto_lleno,
  contiene,
  interseccion,
  type Conjunto,
} from '../../../algoritmos/conjunto_independiente/recursos_comunes.ts'

export type TraceEvent =
  /** Se decide la casilla `casilla`: estos tipos de pieza caben en ella. */
  | { tipo: 'casilla'; casilla: number; opciones: TipoPieza[] }
  | { tipo: 'colocar'; nodo: number }
  | { tipo: 'quitar'; nodo: number }
  /** La casilla se deja vacía y se pasa a la siguiente. */
  | { tipo: 'vaciar'; casilla: number }
  /** Rama descartada: colocadas + cota ≤ mejor. */
  | { tipo: 'podar'; colocadas: number; cota: number; mejor: number }
  | { tipo: 'mejor'; cantidad: number }
  | { tipo: 'fin' }

export type TraceFrame = {
  evento: TraceEvent
  /** Nodos colocados en la rama actual. */
  actual: number[]
  /** Mejor solución encontrada hasta ahora (nodos). */
  mejor: number[]
  /** Llamadas recursivas hasta este momento (igual que `pasos` del algoritmo). */
  pasos: number
}

export function* trazar_exacto(grafo: Grafo): Generator<TraceFrame, void, undefined> {
  const amigos = compatibles(grafo)
  const casillas = grafo.n * grafo.n
  const tipos = agrupar_por_tipo(grafo.piezas)
  const usadas = tipos.map(() => 0)
  let sinColocar = grafo.piezas.length
  const actual: number[] = []
  let mejor: number[] = []
  let pasos = 0

  const frame = (evento: TraceEvent): TraceFrame => ({ evento, actual: [...actual], mejor, pasos })

  function* buscar(casilla: number, libres: Conjunto): Generator<TraceFrame, void, undefined> {
    pasos++
    const caben = Math.min(sinColocar, casillas - casilla)
    if (actual.length + caben <= mejor.length) {
      yield frame({ tipo: 'podar', colocadas: actual.length, cota: caben, mejor: mejor.length })
      return
    }
    if (caben === 0) {
      mejor = [...actual]
      yield frame({ tipo: 'mejor', cantidad: mejor.length })
      return
    }

    // Nodo de la siguiente pieza libre de cada tipo en esta casilla, si no choca con nada.
    const opciones = tipos.flatMap((piezas, t) => {
      if (usadas[t] === piezas.length) return []
      const nodo = grafo.nodosPorPieza[piezas[usadas[t]]][casilla]
      return contiene(libres, nodo) ? [{ t, nodo }] : []
    })
    yield frame({ tipo: 'casilla', casilla, opciones: opciones.map(({ nodo }) => grafo.nodos[nodo].tipo) })

    for (const { t, nodo } of opciones) {
      actual.push(nodo)
      usadas[t]++
      sinColocar--
      yield frame({ tipo: 'colocar', nodo })
      yield* buscar(casilla + 1, interseccion(libres, amigos[nodo]))
      sinColocar++
      usadas[t]--
      actual.pop()
      yield frame({ tipo: 'quitar', nodo })
    }

    yield frame({ tipo: 'vaciar', casilla })
    yield* buscar(casilla + 1, libres)
  }

  yield* buscar(0, conjunto_lleno(grafo.nodos.length))
  yield frame({ tipo: 'fin' })
}
