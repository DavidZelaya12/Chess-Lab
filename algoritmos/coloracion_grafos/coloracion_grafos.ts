/**
 * =============================================================================
 *  COLORACIÓN DE GRAFOS · Nuestro algoritmo: coloración por grupos
 * =============================================================================
 *
 *  Entrada:  un grafo.
 *  Salida:   una coloración propia y el número de colores.
 *
 *  Idea
 *  DSATUR va vértice por vértice y le busca un color a cada uno. Aquí se hace
 *  al revés: se toma un color y se le buscan todos los vértices posibles.
 *  Cada color es un GRUPO de vértices que no son vecinos entre sí, y se arma
 *  un grupo completo antes de pasar al siguiente. Cuanto más grandes salgan
 *  los grupos, menos colores hacen falta.
 *
 *  Cómo se arma un grupo
 *  1. Candidatos: los vértices sin color que no están unidos a ninguno del
 *     grupo. Al empezar el grupo son todos los que no tienen color.
 *  2. Primer vértice: el candidato con MÁS vecinos sin color. Es el más
 *     conflictivo de lo que queda: conviene resolverlo cuanto antes, y al
 *     sacarlo desaparecen muchas aristas del grafo pendiente.
 *  3. Siguientes: el candidato con MENOS vecinos dentro de los candidatos. Al
 *     entrar al grupo, sus vecinos dejan de ser candidatos; elegir el que
 *     menos descarta deja más opciones para seguir creciendo.
 *     Empate: más vecinos sin color (quita más aristas pendientes).
 *  4. El grupo se cierra cuando no queda ningún candidato.
 *  En cualquier empate restante gana el de menor índice, así el resultado es
 *  siempre el mismo.
 *
 *  Por qué la coloración es válida
 *  Un vértice solo entra a un grupo si es candidato, es decir, si no es vecino
 *  de ningún miembro. Dos vértices con el mismo color nunca están unidos.
 *
 *  Por qué termina
 *  Cada grupo nuevo tiene al menos un vértice (si queda alguno sin color, es
 *  candidato), así que hay como mucho V grupos.
 *
 *  Garantía: es voraz (no cambia ninguna decisión), así que NO asegura el
 *  mínimo de colores.
 *
 *  Notación: V = vértices, E = aristas, g(v) = grado de v.
 *
 *  Complejidad
 *  Se hacen exactamente V elecciones, una por vértice. Cada elección recorre
 *  los candidatos y sus listas de vecinos: O(V + E).
 *  - Peor caso: O(V·(V + E)) = O(V³), por ejemplo en un grafo completo.
 *  - Mejor caso: O(V²), en un grafo sin aristas: hay un solo grupo, pero cada
 *    elección todavía compara los candidatos que quedan.
 *  - Memoria adicional: O(V).
 *  En el grafo de reinas (V = n², E = O(n³)) queda O(n⁵).
 * =============================================================================
 */
import { completar_dsatur, resolver_dsatur } from './algoritmo_comunidad.ts'
import {
  clique_golosa,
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

/**
 * Cuántos vecinos de v siguen sin color.
 * Complejidad: O(g(v)), en el mejor y en el peor caso.
 */
function vecinos_sin_color(grafo: Grafo, colores: number[], v: number): number {
  let cuenta = 0
  for (const w of grafo.vecinos[v]) if (colores[w] === 0) cuenta++
  return cuenta
}

/**
 * Primer vértice de un grupo: el candidato con más vecinos sin color.
 * Complejidad: peor caso O(V + E); mejor caso O(V), sin aristas.
 */
function elegir_primero(grafo: Grafo, colores: number[], candidatos: number[]): number {
  let elegido = candidatos[0]
  let mayor = vecinos_sin_color(grafo, colores, elegido)
  for (const v of candidatos) {
    const cuenta = vecinos_sin_color(grafo, colores, v)
    // Solo gana si es estrictamente mayor: como los candidatos van en orden
    // creciente, en empate se queda el de menor índice.
    if (cuenta > mayor) {
      elegido = v
      mayor = cuenta
    }
  }
  return elegido
}

/**
 * Siguientes vértices de un grupo: el candidato con menos vecinos dentro de los
 * candidatos; en empate, el que tenga más vecinos sin color.
 * Complejidad: peor caso O(V + E); mejor caso O(V), sin aristas.
 */
function elegir_siguiente(grafo: Grafo, colores: number[], candidatos: number[]): number {
  // Marca de pertenencia, para preguntar "¿w es candidato?" en O(1).
  const esCandidato = new Array<boolean>(colores.length).fill(false)
  for (const v of candidatos) esCandidato[v] = true

  let elegido = -1
  let menorDentro = Infinity
  let mayorSinColor = -1
  for (const v of candidatos) {
    let dentro = 0
    for (const w of grafo.vecinos[v]) if (esCandidato[w]) dentro++
    const sinColor = vecinos_sin_color(grafo, colores, v)
    // Comparaciones estrictas: en empate total se queda el de menor índice.
    if (dentro < menorDentro || (dentro === menorDentro && sinColor > mayorSinColor)) {
      elegido = v
      menorDentro = dentro
      mayorSinColor = sinColor
    }
  }
  return elegido
}

/**
 * NUESTRO ALGORITMO: colorea un color a la vez. Devuelve colores[v] desde 1.
 * Complejidad: peor caso O(V·(V + E)) = O(V³); mejor caso O(V²).
 */
export function colorear_por_grupos(grafo: Grafo): number[] {
  // 0 significa "sin color".
  const colores = new Array<number>(grafo.vecinos.length).fill(0)
  let sinColorear = colores.length
  let color = 0

  while (sinColorear > 0) {
    // Se abre un grupo nuevo, con un color nuevo.
    color++
    // El grupo está vacío, así que todo vértice sin color es candidato.
    let candidatos: number[] = []
    for (let v = 0; v < colores.length; v++) if (colores[v] === 0) candidatos.push(v)
    let primero = true

    while (candidatos.length > 0) {
      const v = primero
        ? elegir_primero(grafo, colores, candidatos)
        : elegir_siguiente(grafo, colores, candidatos)
      primero = false
      colores[v] = color
      sinColorear--
      // Dejan de ser candidatos el propio v y sus vecinos: no pueden compartir
      // color con él. El filtro conserva el orden creciente.
      const adyacentes = new Set(grafo.vecinos[v])
      candidatos = candidatos.filter((u) => u !== v && !adyacentes.has(u))
    }
  }
  return colores
}

/**
 * `colorear_por_grupos` con el número de colores y el tiempo, en el mismo
 * formato que `resolver_dsatur` para poder compararlos.
 * Complejidad: la de `colorear_por_grupos`.
 */
export function resolver_por_grupos(grafo: Grafo): ResultadoColoracion {
  const inicio = performance.now()
  const colores = colorear_por_grupos(grafo)
  const tiempoMs = performance.now() - inicio
  return { colores, numColores: contar_colores(colores), tiempoMs, pasos: 0 }
}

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
