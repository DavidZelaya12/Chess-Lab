/**
 * Versión trazable de NUESTRO algoritmo (`resolver_exacto`) para el modo paso
 * a paso. Es un generador que repite exactamente la misma búsqueda (mismo
 * orden de piezas, misma ruptura de simetría y mismas podas) y emite un evento
 * en cada decisión. La versión del informe no se toca: esta solo sirve para
 * mostrar cómo busca. Al terminar da el mismo óptimo y el mismo número de pasos.
 */
import type { Grafo } from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'

export type TraceEvent =
  /** Se decide la pieza `pieza`: estas son sus casillas posibles. */
  | { tipo: 'decidir'; pieza: number; candidatas: number[] }
  | { tipo: 'colocar'; nodo: number }
  | { tipo: 'quitar'; nodo: number }
  | { tipo: 'omitir'; pieza: number }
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
  const { nodos, vecinos, nodosPorPieza, piezas } = grafo
  const P = piezas.length
  const casillas = grafo.n * grafo.n

  const gradoPieza = nodosPorPieza.map((lista) => lista.reduce((suma, v) => suma + vecinos[v].length, 0))
  const orden = piezas
    .map((_, p) => p)
    .sort((a, b) => gradoPieza[b] - gradoPieza[a] || piezas[a].localeCompare(piezas[b]) || a - b)

  const conflictos = new Int32Array(nodos.length)
  const actual: number[] = []
  let mejor: number[] = []
  let pasos = 0

  const frame = (evento: TraceEvent): TraceFrame => ({ evento, actual: [...actual], mejor, pasos })

  const minimaSiguiente = (i: number, casilla: number) =>
    i + 1 < P && piezas[orden[i + 1]] === piezas[orden[i]] ? casilla + 1 : 0

  function cotaRestantes(i: number, casillaMinima: number): number {
    let cota = 0
    let j = i
    while (j < P) {
      const tipo = piezas[orden[j]]
      let fin = j
      while (fin < P && piezas[orden[fin]] === tipo) fin++
      const restantes = j === i && casillaMinima >= casillas ? 0 : fin - j
      let libres = 0
      for (const v of nodosPorPieza[orden[j]]) {
        if (libres >= restantes) break
        if (conflictos[v] === 0) libres++
      }
      cota += Math.min(restantes, libres)
      j = fin
    }
    return cota
  }

  function* rama(i: number, casillaMinima: number): Generator<TraceFrame, void, undefined> {
    pasos++
    if (actual.length + (P - i) <= mejor.length) {
      yield frame({ tipo: 'podar', colocadas: actual.length, cota: P - i, mejor: mejor.length })
      return
    }
    const cota = cotaRestantes(i, casillaMinima)
    if (actual.length + cota <= mejor.length) {
      yield frame({ tipo: 'podar', colocadas: actual.length, cota, mejor: mejor.length })
      return
    }
    if (i === P) {
      mejor = [...actual]
      yield frame({ tipo: 'mejor', cantidad: mejor.length })
      return
    }

    const posibles = nodosPorPieza[orden[i]].filter((v) => nodos[v].casilla >= casillaMinima && conflictos[v] === 0)
    yield frame({ tipo: 'decidir', pieza: orden[i], candidatas: posibles.map((v) => nodos[v].casilla) })

    for (const v of nodosPorPieza[orden[i]]) {
      if (nodos[v].casilla < casillaMinima || conflictos[v] > 0) continue
      for (const w of vecinos[v]) conflictos[w]++
      actual.push(v)
      yield frame({ tipo: 'colocar', nodo: v })
      yield* rama(i + 1, minimaSiguiente(i, nodos[v].casilla))
      actual.pop()
      for (const w of vecinos[v]) conflictos[w]--
      yield frame({ tipo: 'quitar', nodo: v })
    }

    yield frame({ tipo: 'omitir', pieza: orden[i] })
    yield* rama(i + 1, minimaSiguiente(i, casillas - 1))
  }

  yield* rama(0, 0)
  yield frame({ tipo: 'fin' })
}
