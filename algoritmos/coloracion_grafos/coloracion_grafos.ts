/**
 * =============================================================================
 *  COLORACIÓN DE GRAFOS · Nuestro algoritmo: DSATUR-BA
 *  (DSATUR con retroceso acotado)
 * =============================================================================
 *
 *  Entrada:  un grafo y un presupuesto L de nodos del árbol de búsqueda.
 *  Salida:   una coloración propia, el número de colores, los nodos explorados
 *            y si se demostró que ese número es el óptimo.
 *
 *  Idea
 *  1. Cota inferior: se busca una clique Q de forma golosa. Sus vértices son
 *     todos vecinos entre sí, así que necesitan |Q| colores distintos:
 *     LB = |Q| ≤ óptimo.
 *  2. Cota superior: la solución de DSATUR original.
 *  3. Se fijan los colores 1..|Q| en la clique. No se pierde ninguna solución,
 *     porque en toda coloración Q usa |Q| colores distintos y se pueden
 *     renombrar. Así no se exploran las |Q|! permutaciones equivalentes.
 *  4. Retroceso: en cada nodo se elige un vértice con el criterio de DSATUR y
 *     se prueban los colores ya usados y, como mucho, UNO nuevo (todos los
 *     colores sin usar son intercambiables). Nunca se prueba un color que no
 *     mejore la mejor solución.
 *  5. El presupuesto L limita el trabajo: al agotarse se devuelve lo mejor.
 *
 *  Cuándo queda demostrado el óptimo
 *  - mejor_igual_LB:    la mejor solución alcanza la cota inferior.
 *  - busqueda_agotada:  se recorrió todo el árbol sin quedarse sin presupuesto,
 *                       así que no existe una solución con menos colores.
 *  - no_demostrado:     se acabó el presupuesto antes.
 *
 *  Variante de ajedrez (`resolver_reinas_ba`): la primera clase de color es una
 *  solución del problema de las n reinas. Eso restringe el espacio de búsqueda,
 *  así que agotar el árbol solo demuestra el óptimo ENTRE las coloraciones que
 *  contienen esa solución (alcance `reinas_fijas`).
 *
 *  Notación: V = vértices, E = aristas, L = presupuesto.
 *
 *  Complejidad
 *  - clique_golosa       O(V²) comprobaciones de candidatos, más O(E).
 *  - resolver_dsatur_ba  O(V² + L·V) en el peor caso. La preparación (clique,
 *                        estado y DSATUR inicial) cuesta O(V² + E) = O(V²),
 *                        porque E < V². Cada uno de los L nodos cuesta O(V):
 *                        elegir vértice, recorrer a lo sumo V colores y el
 *                        pintar/despintar con el que se llegó a él (uno por
 *                        nodo, no uno por cada color de cada nodo). Con L fijo
 *                        es polinomial; con L = ∞ es exacto y exponencial.
 *  - resolver_n_reinas   O(n!) en el peor caso.
 * =============================================================================
 */
import { completar_dsatur, resolver_dsatur } from './algoritmo_comunidad.ts'
import {
  contar_colores,
  crear_estado,
  despintar,
  pintar,
  se_atacan,
  seleccionar_vertice,
  type Estado,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

export type Demostracion = 'mejor_igual_LB' | 'busqueda_agotada' | 'no_demostrado'

/** global: sobre todo el grafo. reinas_fijas: solo con esa primera clase de color. */
export type Alcance = 'global' | 'reinas_fijas'

export interface ResultadoBA extends ResultadoColoracion {
  /** LB: tamaño de la clique inicial (0 si no se usó). */
  cotaInferior: number
  demostracion: Demostracion
  /** Conjunto de coloraciones sobre el que vale la demostración. */
  alcance: Alcance
}

export interface OpcionesBA {
  /** Presupuesto L: máximo de nodos del árbol de búsqueda. */
  limiteNodos: number
  /** Por defecto true. Con false no hay clique ni cota inferior (para comparar). */
  usarClique?: boolean
}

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

/**
 * Retroceso acotado a partir de una coloración parcial (`estado`) y de una
 * solución completa conocida (`inicial`), que hace de cota superior.
 * Lo comparten DSATUR-BA y la variante de las n reinas.
 */
function retroceso_acotado(
  grafo: Grafo,
  estado: Estado,
  inicial: number[],
  cotaInferior: number,
  limiteNodos: number,
): { colores: number[]; numColores: number; pasos: number; demostracion: Demostracion } {
  let mejorColores = [...inicial]
  let mejor = contar_colores(inicial)
  let presupuesto = limiteNodos
  let pasos = 0
  // true si alguna rama quedó sin explorar por falta de presupuesto.
  let cortado = false

  /** k = colores usados hasta ahora (son exactamente 1..k). */
  function buscar(k: number): void {
    // Nada que ganar: la mejor ya es óptima, o esta rama ya usa tantos colores
    // como ella. Se mira antes que el presupuesto porque no es un corte.
    if (mejor === cotaInferior || k >= mejor) return
    if (presupuesto <= 0) {
      cortado = true
      return
    }
    presupuesto--
    pasos++

    if (estado.sinColorear === 0) {
      // Como k < mejor, esta solución es estrictamente mejor.
      mejor = k
      mejorColores = [...estado.colores]
      return
    }

    const v = seleccionar_vertice(grafo, estado)
    // La condición se reevalúa en cada vuelta porque `mejor` puede bajar dentro
    // de un hijo: colores hasta k+1 (uno nuevo como máximo) y menores que mejor.
    // `k < mejor` evita seguir en un nodo que dejó de poder mejorar.
    for (let c = 1; c <= Math.min(k + 1, mejor - 1) && k < mejor && !cortado; c++) {
      if (estado.usos[v][c] > 0) continue
      pintar(grafo, estado, v, c)
      buscar(Math.max(k, c))
      despintar(grafo, estado, v)
    }
  }

  buscar(Math.max(0, ...estado.colores))

  const demostracion: Demostracion =
    mejor === cotaInferior ? 'mejor_igual_LB' : cortado ? 'no_demostrado' : 'busqueda_agotada'
  return { colores: mejorColores, numColores: mejor, pasos, demostracion }
}

/**
 * NUESTRO ALGORITMO: DSATUR con retroceso acotado.
 * Complejidad: O(V² + L·V); ver la cabecera.
 */
export function resolver_dsatur_ba(grafo: Grafo, opciones: OpcionesBA): ResultadoBA {
  const inicio = performance.now()
  const clique = opciones.usarClique === false ? [] : clique_golosa(grafo)
  const estado = crear_estado(grafo)
  clique.forEach((v, i) => pintar(grafo, estado, v, i + 1))

  const busqueda = retroceso_acotado(
    grafo,
    estado,
    resolver_dsatur(grafo).colores,
    clique.length,
    opciones.limiteNodos,
  )
  return {
    ...busqueda,
    cotaInferior: clique.length,
    alcance: 'global',
    tiempoMs: performance.now() - inicio,
  }
}

/**
 * Una solución del problema de las n reinas por backtracking: una reina por
 * fila, probando las columnas de izquierda a derecha. Devuelve las casillas de
 * la primera solución encontrada, o null si no existe (n = 2 y n = 3).
 * Complejidad: O(n!) en el peor caso.
 */
export function resolver_n_reinas(n: number): number[] | null {
  const reinas: number[] = []

  function colocar(fila: number): boolean {
    if (fila === n) return true
    for (let columna = 0; columna < n; columna++) {
      const casilla = fila * n + columna
      if (reinas.some((otra) => se_atacan(otra, casilla, n))) continue
      reinas.push(casilla)
      if (colocar(fila + 1)) return true
      reinas.pop()
    }
    return false
  }

  return colocar(0) ? reinas : null
}

/**
 * Variante de ajedrez: DSATUR-BA donde el color 1 es una solución de las
 * n reinas. Solo tiene sentido en grafos de reinas.
 *
 * Pasos:
 *  1. Pintar la solución de las n reinas con el color 1. Ningún otro vértice
 *     puede usar el 1, porque ya hay una reina en cada fila.
 *  2. Cota superior: completar con DSATUR desde ahí, para que la solución
 *     devuelta respete siempre la variante.
 *  3. Pintar la clique: el vértice que ya sea reina conserva el color 1 (hay a
 *     lo sumo uno, porque las reinas no se atacan); los demás reciben colores
 *     nuevos y distintos.
 *  4. Retroceso acotado sobre el resto, con el mismo presupuesto L.
 *
 * Si no existe solución de n reinas, se usa DSATUR-BA normal.
 * Complejidad: O(n!) para las reinas, más la de DSATUR-BA.
 */
export function resolver_reinas_ba(grafo: Grafo, opciones: OpcionesBA): ResultadoBA {
  const inicio = performance.now()
  if (grafo.tablero === undefined) {
    throw new Error('La variante de las n reinas necesita un grafo de reinas')
  }
  const reinas = resolver_n_reinas(grafo.tablero)
  if (reinas === null) {
    const normal = resolver_dsatur_ba(grafo, opciones)
    return { ...normal, tiempoMs: performance.now() - inicio }
  }

  const estado = crear_estado(grafo)
  for (const v of reinas) pintar(grafo, estado, v, 1)

  const completa = crear_estado(grafo)
  for (const v of reinas) pintar(grafo, completa, v, 1)
  completar_dsatur(grafo, completa)

  const clique = opciones.usarClique === false ? [] : clique_golosa(grafo)
  let color = 1
  for (const v of clique) {
    if (estado.colores[v] === 0) pintar(grafo, estado, v, ++color)
  }

  // LB es la cota del grafo completo, así que alcanzarla demuestra el óptimo global.
  const busqueda = retroceso_acotado(
    grafo,
    estado,
    completa.colores,
    clique.length,
    opciones.limiteNodos,
  )
  return {
    ...busqueda,
    cotaInferior: clique.length,
    alcance: busqueda.demostracion === 'mejor_igual_LB' ? 'global' : 'reinas_fijas',
    tiempoMs: performance.now() - inicio,
  }
}
