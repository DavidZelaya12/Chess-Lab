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
 *  (`resolver_exacto`, backtracking por piezas). Se compara contra el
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
 *  - resolver_exacto     peor O((n²+1)^P)   mejor casi lineal en V.   Óptimo.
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
 * NUESTRO ALGORITMO. Backtracking con poda que ramifica por pieza, no por
 * nodo: aprovecha que el grafo viene de un tablero. Para cada pieza se prueba
 * colocarla en cada casilla libre y sin conflicto, o bien omitirla. Se
 * descarta la rama si colocadas + piezas restantes ≤ mejor encontrada.
 *
 * Detalles de implementación (no cambian el resultado):
 * - Las piezas con más conflictos se exploran primero.
 * - Ruptura de simetría: las piezas del mismo tipo se colocan en casillas
 *   crecientes, y si se omite una, se omiten las siguientes de su tipo.
 * - Poda reforzada: por cada tipo, min(piezas restantes de ese tipo, casillas
 *   aún disponibles para ese tipo).
 * - `conflictos[v]` cuenta cuántas piezas colocadas chocan con el nodo v, para
 *   saber en O(1) si v sigue disponible.
 *
 * Complejidad: peor caso O((n²+1)^P); mejor caso casi lineal en V (la primera
 * rama coloca todas las piezas y la poda corta el resto). Devuelve el óptimo.
 */
export function resolver_exacto(grafo: Grafo, opciones: { limiteMs?: number } = {}): Resultado {
  const inicio = performance.now()
  const limiteMs = opciones.limiteMs ?? Infinity
  const { nodos, vecinos, nodosPorPieza, piezas } = grafo
  const P = piezas.length
  const casillas = grafo.n * grafo.n

  const gradoPieza = nodosPorPieza.map((lista) =>
    lista.reduce((suma, v) => suma + vecinos[v].length, 0),
  )
  // Piezas iguales quedan juntas y en orden de índice (como pide la arista d).
  const orden = piezas
    .map((_, p) => p)
    .sort(
      (a, b) =>
        gradoPieza[b] - gradoPieza[a] || piezas[a].localeCompare(piezas[b]) || a - b,
    )

  const conflictos = new Int32Array(nodos.length)
  const actual: number[] = []
  let mejor: number[] = []
  let pasos = 0
  let completo = true

  // Casilla mínima para la pieza i+1: si es del mismo tipo que la i, debe ir
  // después de ella; si la i se omitió (casilla = n²), también se omite.
  const minimaSiguiente = (i: number, casilla: number) =>
    i + 1 < P && piezas[orden[i + 1]] === piezas[orden[i]] ? casilla + 1 : 0

  // Cota de las piezas restantes que todavía caben: por cada tipo,
  // min(piezas restantes de ese tipo, casillas aún disponibles para ese tipo).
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

  function rama(i: number, casillaMinima: number): void {
    pasos++
    if ((pasos & 1023) === 0 && performance.now() - inicio > limiteMs) completo = false
    if (!completo) return

    // Poda: ni colocando todas las piezas restantes se supera la mejor solución.
    if (actual.length + (P - i) <= mejor.length) return
    // Poda reforzada: solo cuentan las piezas restantes que aún tienen casilla.
    if (actual.length + cotaRestantes(i, casillaMinima) <= mejor.length) return
    if (i === P) {
      mejor = [...actual]
      return
    }

    for (const v of nodosPorPieza[orden[i]]) {
      if (nodos[v].casilla < casillaMinima || conflictos[v] > 0) continue
      for (const w of vecinos[v]) conflictos[w]++
      actual.push(v)
      rama(i + 1, minimaSiguiente(i, nodos[v].casilla))
      actual.pop()
      for (const w of vecinos[v]) conflictos[w]--
    }

    // Omitir la pieza i.
    rama(i + 1, minimaSiguiente(i, casillas - 1))
  }

  rama(0, 0)

  return {
    colocadas: a_colocaciones(grafo, mejor),
    tiempoMs: performance.now() - inicio,
    pasos,
    completo,
  }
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
