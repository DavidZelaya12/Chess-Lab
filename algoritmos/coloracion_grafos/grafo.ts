/**
 * =============================================================================
 *  COLORACIÓN DE GRAFOS · Modelo común
 * =============================================================================
 *
 *  Pregunta: ¿cuál es el menor número de colores con el que se pueden pintar
 *  los vértices de un grafo sin que dos vecinos compartan color?
 *
 *  Este archivo tiene lo que comparten los algoritmos: los generadores de
 *  grafos, el estado de una coloración parcial, el criterio de selección de
 *  DSATUR y el validador. Los algoritmos están aparte:
 *    - algoritmo_comunidad.ts  DSATUR original (`resolver_dsatur`).
 *    - coloracion_grafos.ts    NUESTRO ALGORITMO, DSATUR-BA, y su variante.
 *
 *  Grafo de reinas n×n (benchmark principal)
 *  - Vértice: cada casilla; casilla = fila·n + columna, con la fila 0 arriba.
 *  - Arista: una reina en una casilla ataca la otra (misma fila, columna o
 *    diagonal).
 *  - Un color es un grupo de casillas donde caben reinas sin atacarse. Pintar
 *    el tablero con n colores equivale a superponer n soluciones disjuntas del
 *    problema de las n reinas.
 *
 *  Colores: se numeran desde 1. El 0 significa "sin color".
 *
 *  Notación: V = vértices, E = aristas, g(v) = grado de v.
 *
 *  Teoría: decidir si un grafo admite k colores (k ≥ 3) es NP-completo.
 *  Verificar una coloración es polinomial, O(V + E).
 * =============================================================================
 */

export interface Grafo {
  /** Lista de adyacencia: vecinos[v] son los vértices unidos a v, en orden creciente. */
  vecinos: number[][]
  aristas: number
  /** Lado del tablero; solo existe en los grafos de reinas. */
  tablero?: number
}

export interface ResultadoColoracion {
  /** colores[v] es el color del vértice v (1, 2, …). */
  colores: number[]
  numColores: number
  tiempoMs: number
  /** Nodos del árbol de búsqueda explorados (0 si el algoritmo no busca). */
  pasos: number
}

export interface VerificacionColoracion {
  valida: boolean
  /** Aristas con los dos extremos del mismo color. */
  conflictos: [number, number][]
  /** Vértices que no tienen un color válido (entero ≥ 1). */
  sinColor: number[]
}

// --- Generadores --------------------------------------------------------------

/**
 * Grafo con V vértices a partir de su lista de aristas. Ignora lazos y aristas
 * repetidas, para que el grado de cada vértice sea el número real de vecinos
 * (DSATUR lo usa para desempatar).
 * Complejidad: O(V + E log E).
 */
export function construir_grafo(V: number, aristas: [number, number][]): Grafo {
  const conjuntos = Array.from({ length: V }, () => new Set<number>())
  for (const [u, v] of aristas) {
    if (u === v) continue
    conjuntos[u].add(v)
    conjuntos[v].add(u)
  }
  const vecinos = conjuntos.map((c) => [...c].sort((a, b) => a - b))
  const total = vecinos.reduce((suma, lista) => suma + lista.length, 0)
  // Cada arista aparece en dos listas, por eso se divide entre 2.
  return { vecinos, aristas: total / 2 }
}

/**
 * Grafo de las reinas n×n: V = n² casillas.
 * Complejidad: O(V²) = O(n⁴), porque compara cada par de casillas.
 */
export function construir_grafo_reinas(n: number): Grafo {
  const aristas: [number, number][] = []
  for (let u = 0; u < n * n; u++) {
    for (let v = u + 1; v < n * n; v++) {
      if (se_atacan(u, v, n)) aristas.push([u, v])
    }
  }
  return { ...construir_grafo(n * n, aristas), tablero: n }
}

/** ¿Dos casillas distintas están en la misma fila, columna o diagonal? O(1). */
export function se_atacan(a: number, b: number, n: number): boolean {
  const df = Math.abs(Math.floor(a / n) - Math.floor(b / n))
  const dc = Math.abs((a % n) - (b % n))
  return a !== b && (df === 0 || dc === 0 || df === dc)
}

/**
 * Grafo aleatorio G(V, p) de Erdős–Rényi: cada par de vértices se une con
 * probabilidad p, de forma independiente. Con la misma semilla sale siempre el
 * mismo grafo, para que los experimentos se puedan repetir.
 * Complejidad: O(V²).
 */
export function construir_grafo_aleatorio(V: number, p: number, semilla: number): Grafo {
  const aleatorio = crear_aleatorio(semilla)
  const aristas: [number, number][] = []
  for (let u = 0; u < V; u++) {
    for (let v = u + 1; v < V; v++) {
      if (aleatorio() < p) aristas.push([u, v])
    }
  }
  return construir_grafo(V, aristas)
}

/**
 * Generador pseudoaleatorio mulberry32. `Math.random` no admite semilla, y sin
 * semilla no podríamos reproducir una instancia. Devuelve números en [0, 1).
 */
function crear_aleatorio(semilla: number): () => number {
  let estado = semilla >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// --- Coloración parcial y criterio de DSATUR ----------------------------------

export interface Estado {
  colores: number[]
  sinColorear: number
  /**
   * usos[v][c]: cuántos vecinos de v tienen el color c. Se guarda la cantidad
   * y no un simple sí/no porque, al retroceder, quitar un color a un vecino no
   * lo libera si otro vecino lo sigue usando.
   */
  usos: Int32Array[]
  /** saturacion[v]: cuántos colores DISTINTOS hay entre los vecinos de v. */
  saturacion: Int32Array
}

/** Estado con todos los vértices sin color. O(V²). */
export function crear_estado(grafo: Grafo): Estado {
  const V = grafo.vecinos.length
  return {
    colores: new Array<number>(V).fill(0),
    sinColorear: V,
    // Nunca se necesitan más de V + 1 colores; la posición 0 no se usa.
    usos: Array.from({ length: V }, () => new Int32Array(V + 2)),
    saturacion: new Int32Array(V),
  }
}

/** Pinta v (que no tenía color) y actualiza la saturación de sus vecinos. O(g(v)). */
export function pintar(grafo: Grafo, estado: Estado, v: number, color: number): void {
  estado.colores[v] = color
  estado.sinColorear--
  for (const w of grafo.vecinos[v]) {
    // Solo sube la saturación si es la primera vez que w ve este color.
    if (estado.usos[w][color]++ === 0) estado.saturacion[w]++
  }
}

/** Operación inversa de `pintar`, para el retroceso. O(g(v)). */
export function despintar(grafo: Grafo, estado: Estado, v: number): void {
  const color = estado.colores[v]
  estado.colores[v] = 0
  estado.sinColorear++
  for (const w of grafo.vecinos[v]) {
    if (--estado.usos[w][color] === 0) estado.saturacion[w]--
  }
}

/**
 * Criterio de DSATUR: entre los vértices sin color,
 *   1. el de mayor saturación (es el que menos opciones tiene),
 *   2. en empate, el de mayor grado en el grafo completo,
 *   3. en empate, el de menor índice.
 * El tercero sale solo: se recorre en orden creciente y un candidato solo
 * reemplaza al elegido si es estrictamente mejor.
 * Devuelve -1 si no queda ninguno. O(V).
 */
export function seleccionar_vertice(grafo: Grafo, estado: Estado): number {
  const { colores, saturacion } = estado
  let elegido = -1
  for (let v = 0; v < colores.length; v++) {
    if (colores[v] !== 0) continue
    if (
      elegido === -1 ||
      saturacion[v] > saturacion[elegido] ||
      (saturacion[v] === saturacion[elegido] &&
        grafo.vecinos[v].length > grafo.vecinos[elegido].length)
    ) {
      elegido = v
    }
  }
  return elegido
}

/** Número de colores distintos de una coloración completa. O(V). */
export function contar_colores(colores: number[]): number {
  return new Set(colores).size
}

// --- Validador ----------------------------------------------------------------

/**
 * Comprueba que una coloración sea propia: todos los vértices tienen color y
 * ninguna arista une dos vértices del mismo color. Es independiente de los
 * algoritmos (no usa su estado interno), así que sirve para auditarlos.
 * Complejidad: O(V + E).
 */
export function verificar_coloracion(grafo: Grafo, colores: number[]): VerificacionColoracion {
  const conflictos: [number, number][] = []
  const sinColor: number[] = []
  grafo.vecinos.forEach((lista, u) => {
    if (!Number.isInteger(colores[u]) || colores[u] < 1) {
      sinColor.push(u)
      return
    }
    for (const v of lista) {
      // u < v: cada arista se revisa una sola vez.
      if (u < v && colores[u] === colores[v]) conflictos.push([u, v])
    }
  })
  return { valida: conflictos.length === 0 && sinColor.length === 0, conflictos, sinColor }
}

// --- Cota inferior (para medir, no colorea) -----------------------------------

/**
 * Clique golosa: empieza en el vértice de mayor grado y agrega, una y otra vez,
 * el candidato de mayor grado que sea vecino de TODOS los ya elegidos. En
 * empate gana el de menor índice. No garantiza la clique máxima, pero cualquier
 * clique es una cota inferior válida y esta se calcula muy rápido.
 * Complejidad: O(V² + E).
 */
export function clique_golosa(grafo: Grafo): number[] {
  const grado = (v: number) => grafo.vecinos[v].length
  const clique: number[] = []
  // Al principio cualquier vértice es candidato.
  let candidatos = grafo.vecinos.map((_, v) => v)
  while (candidatos.length > 0) {
    // Los candidatos van en orden creciente: solo gana un grado estrictamente mayor.
    let elegido = candidatos[0]
    for (const v of candidatos) if (grado(v) > grado(elegido)) elegido = v
    clique.push(elegido)
    // Sobreviven los que además son vecinos del recién elegido (él mismo sale).
    const adyacentes = new Set(grafo.vecinos[elegido])
    candidatos = candidatos.filter((v) => adyacentes.has(v))
  }
  return clique
}
