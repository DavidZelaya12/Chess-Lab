/**
 * =============================================================================
 *  PROBLEMA 1 · Máximo de piezas sin ataques (conjunto independiente máximo)
 * =============================================================================
 *
 *  Pregunta: dado un tablero n×n y un set limitado y mezclado de piezas (reyes,
 *  reinas, torres, alfiles y caballos), ¿cuál es el máximo de piezas que se
 *  pueden colocar sin que ninguna ataque a otra? No se usan peones: su ataque
 *  no es simétrico y complica el modelo.
 *
 *  Entrada:  n y la lista de piezas.
 *  Salida:   número máximo de piezas colocables, sus posiciones y el tiempo de
 *            ejecución.
 *
 *  Comparación: este archivo tiene el modelo y NUESTRO ALGORITMO
 *  (`resolver_exacto`, backtracking por casillas). Se compara contra el
 *  ALGORITMO DE LA COMUNIDAD, el clique máximo de Tomita y Seki (MCQ), que está
 *  en algoritmo_comunidad.ts (`resolver_comunidad`). Los dos reciben el mismo
 *  grafo y deben dar el mismo número de piezas.
 *
 *  Modelo (grafo de conflictos)
 *  - Nodo: cada par (pieza, casilla) posible, p. ej. "reina #2 en e4".
 *  - Arista entre dos nodos si no pueden estar juntos en la solución:
 *      a) misma pieza (una pieza ocupa una sola casilla),
 *      b) misma casilla (una casilla admite una sola pieza),
 *      c) una de las dos piezas ataca la casilla de la otra. Se revisan ambas
 *         direcciones: una reina puede no atacar a un caballo que sí la ataca.
 *      d) ruptura de simetría: dos piezas del mismo tipo son intercambiables,
 *         así que la de menor índice va en la casilla menor. Esta arista no
 *         cambia el máximo (cualquier solución se puede renumerar) pero evita
 *         que la misma colocación aparezca r! veces con r piezas iguales.
 *  - Simplificación: se ignora el bloqueo de línea de visión. Cada pieza ataca
 *    todo su patrón aunque haya otra pieza en medio.
 *  - Solución: un conjunto independiente del grafo; su tamaño es el número de
 *    piezas colocadas.
 *
 *  Notación: P = piezas, n² = casillas, V = P·n² nodos, E = aristas,
 *            k = piezas de una colocación.
 *
 *  Complejidad
 *  - construir_grafo     O(V²)              compara cada par de nodos.
 *  - verificar           O(k²)              compara cada par de piezas colocadas.
 *  - resolver_exacto     peor O(6^(n²))     recorre casilla por casilla.  Óptimo.
 *  - resolver_comunidad  peor O(2^V)        ver algoritmo_comunidad.ts. Óptimo.
 *
 *  Teoría: la versión de decisión (¿caben k piezas?) de conjunto independiente
 *  es NP-completa. Verificar una colocación es polinomial; encontrar el máximo
 *  no se sabe hacer en tiempo polinomial.
 *
 *  Casillas: se numeran casilla = fila·n + columna, con la fila 0 arriba
 *  (en 8×8, la casilla 0 es a8 y la 63 es h1).
 * =============================================================================
 */

import { compatibles, conjunto_lleno, contiene, crear_reloj, interseccion, type Conjunto } from './recursos_comunes.ts'

export type TipoPieza = 'rey' | 'reina' | 'torre' | 'alfil' | 'caballo'

export interface Nodo {
  id: number
  /** Índice de la pieza en la lista de entrada. */
  pieza: number
  tipo: TipoPieza
  casilla: number
}

export interface Grafo {
  n: number
  piezas: TipoPieza[]
  /** Nodos en orden de pieza y, dentro de cada pieza, de casilla. */
  nodos: Nodo[]
  /** Lista de adyacencia: vecinos[v] son los nodos que no pueden estar junto a v. */
  vecinos: number[][]
  /** nodosPorPieza[p]: nodos de la pieza p, ordenados por casilla. */
  nodosPorPieza: number[][]
  aristas: number
}

export interface Colocacion {
  pieza: number
  tipo: TipoPieza
  casilla: number
}

export interface Resultado {
  colocadas: Colocacion[]
  tiempoMs: number
  /** Llamadas recursivas: nodos visitados del árbol de búsqueda. */
  pasos: number
  /** false si se detuvo por el límite de tiempo (no garantiza el óptimo). */
  completo: boolean
}

export interface Verificacion {
  valida: boolean
  /** Pares de índices (en la solución) que se atacan o comparten casilla. */
  conflictos: [number, number][]
  /** Índices de piezas fuera del tablero. */
  invalidas: number[]
}

/**
 * ¿La pieza `tipo` situada en `desde` ataca la casilla `hasta`?
 * Ignora la línea de visión. O(1).
 */
export function ataca(tipo: TipoPieza, desde: number, hasta: number, n: number): boolean {
  if (desde === hasta) return false
  const df = Math.abs(Math.floor(desde / n) - Math.floor(hasta / n))
  const dc = Math.abs((desde % n) - (hasta % n))
  switch (tipo) {
    case 'rey':
      return df <= 1 && dc <= 1
    case 'reina':
      return df === 0 || dc === 0 || df === dc
    case 'torre':
      return df === 0 || dc === 0
    case 'alfil':
      return df === dc
    case 'caballo':
      return (df === 1 && dc === 2) || (df === 2 && dc === 1)
  }
}

/** ¿Dos colocaciones no pueden coexistir en el tablero? Ataque en ambas direcciones. O(1). */
export function en_conflicto(a: Colocacion, b: Colocacion, n: number): boolean {
  return (
    a.pieza === b.pieza ||
    a.casilla === b.casilla ||
    ataca(a.tipo, a.casilla, b.casilla, n) ||
    ataca(b.tipo, b.casilla, a.casilla, n)
  )
}

/**
 * Arista de ruptura de simetría: entre dos piezas del mismo tipo, la de menor
 * índice debe ir en la casilla menor. O(1).
 */
function rompe_simetria(a: Nodo, b: Nodo): boolean {
  if (a.tipo !== b.tipo || a.pieza === b.pieza) return false
  const [menor, mayor] = a.pieza < b.pieza ? [a, b] : [b, a]
  return mayor.casilla < menor.casilla
}

/** Nombre algebraico de una casilla (a8, e4…). Válido hasta n = 26. O(1). */
export function nombre_casilla(casilla: number, n: number): string {
  const fila = Math.floor(casilla / n)
  const columna = casilla % n
  return `${String.fromCharCode(97 + columna)}${n - fila}`
}

/**
 * Genera el grafo de conflictos: un nodo por cada (pieza, casilla) y una
 * arista por cada par de nodos que no pueden estar juntos en la solución.
 * Complejidad: O(V²) tiempo y O(V + E) memoria, con V = P·n².
 */
export function construir_grafo(n: number, piezas: TipoPieza[]): Grafo {
  const nodos: Nodo[] = []
  const nodosPorPieza: number[][] = piezas.map(() => [])

  piezas.forEach((tipo, pieza) => {
    for (let casilla = 0; casilla < n * n; casilla++) {
      nodosPorPieza[pieza].push(nodos.length)
      nodos.push({ id: nodos.length, pieza, tipo, casilla })
    }
  })

  const vecinos: number[][] = nodos.map(() => [])
  let aristas = 0
  for (let u = 0; u < nodos.length; u++) {
    for (let v = u + 1; v < nodos.length; v++) {
      if (en_conflicto(nodos[u], nodos[v], n) || rompe_simetria(nodos[u], nodos[v])) {
        vecinos[u].push(v)
        vecinos[v].push(u)
        aristas++
      }
    }
  }

  return { n, piezas, nodos, vecinos, nodosPorPieza, aristas }
}

/**
 * Valida una colocación propuesta por el usuario comparando cada par de piezas.
 * Solo revisa reglas del tablero (no la ruptura de simetría, que es del modelo).
 * Complejidad: O(k²) con k = piezas colocadas.
 */
export function verificar(solucion: Colocacion[], n: number): Verificacion {
  const invalidas: number[] = []
  const conflictos: [number, number][] = []

  for (let i = 0; i < solucion.length; i++) {
    const { casilla } = solucion[i]
    if (casilla < 0 || casilla >= n * n) invalidas.push(i)
    for (let j = i + 1; j < solucion.length; j++) {
      if (en_conflicto(solucion[i], solucion[j], n)) conflictos.push([i, j])
    }
  }

  return { valida: conflictos.length === 0 && invalidas.length === 0, conflictos, invalidas }
}

/**
 * NUESTRO ALGORITMO. Backtracking por casillas: recorre el tablero de la
 * primera a la última casilla y, en cada una, prueba dos cosas:
 *   1. poner la siguiente pieza libre de cada tipo (si no choca con nada), o
 *   2. dejar la casilla vacía.
 * Poda: si las piezas colocadas más las que todavía podrían caber no superan
 * la mejor solución, la rama se descarta.
 *
 * Las piezas de un mismo tipo se usan en orden (primero la 1, luego la 2…),
 * así que nunca se prueba la misma colocación dos veces con piezas cambiadas.
 * Usa los mismos recursos que el algoritmo de la comunidad (recursos_comunes.ts).
 *
 * Complejidad: peor caso O(6^(n²)): cada casilla queda vacía o recibe uno de
 * los 5 tipos. Devuelve el óptimo.
 */
export function resolver_exacto(grafo: Grafo, opciones: { limiteMs?: number } = {}): Resultado {
  const reloj = crear_reloj(opciones.limiteMs)
  const amigos = compatibles(grafo)
  const casillas = grafo.n * grafo.n
  const tipos = agrupar_por_tipo(grafo.piezas)
  const usadas = tipos.map(() => 0)
  let sinColocar = grafo.piezas.length
  const actual: number[] = []
  let mejor: number[] = []

  /** Decide la casilla `casilla`; `libres` son los nodos que aún no chocan con nada. */
  function buscar(casilla: number, libres: Conjunto): void {
    if (!reloj.contar()) return

    // Poda: caben como mucho las piezas sin colocar, y una por casilla restante.
    const caben = Math.min(sinColocar, casillas - casilla)
    if (actual.length + caben <= mejor.length) return
    if (caben === 0) {
      mejor = [...actual]
      return
    }

    // 1. Poner la siguiente pieza libre de cada tipo.
    tipos.forEach((piezas, t) => {
      if (usadas[t] === piezas.length || !reloj.completo) return
      const nodo = grafo.nodosPorPieza[piezas[usadas[t]]][casilla]
      if (!contiene(libres, nodo)) return
      actual.push(nodo)
      usadas[t]++
      sinColocar--
      buscar(casilla + 1, interseccion(libres, amigos[nodo]))
      sinColocar++
      usadas[t]--
      actual.pop()
    })

    // 2. Dejar la casilla vacía.
    buscar(casilla + 1, libres)
  }

  buscar(0, conjunto_lleno(grafo.nodos.length))

  return {
    colocadas: a_colocaciones(grafo, mejor),
    tiempoMs: reloj.tiempoMs,
    pasos: reloj.pasos,
    completo: reloj.completo,
  }
}

/**
 * Agrupa los índices de las piezas por tipo, en orden de aparición:
 * ['reina', 'torre', 'reina'] → [[0, 2], [1]]. O(P).
 */
export function agrupar_por_tipo(piezas: TipoPieza[]): number[][] {
  const grupos = new Map<TipoPieza, number[]>()
  piezas.forEach((tipo, pieza) => grupos.set(tipo, [...(grupos.get(tipo) ?? []), pieza]))
  return [...grupos.values()]
}

/** Convierte ids de nodo en colocaciones ordenadas por pieza. O(k log k). */
export function a_colocaciones(grafo: Grafo, ids: number[]): Colocacion[] {
  return ids
    .map((v) => {
      const { pieza, tipo, casilla } = grafo.nodos[v]
      return { pieza, tipo, casilla }
    })
    .sort((a, b) => a.pieza - b.pieza)
}
