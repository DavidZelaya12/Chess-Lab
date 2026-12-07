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
import { contar_colores, type Grafo, type ResultadoColoracion } from './grafo.ts'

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
  return { colores, numColores: contar_colores(colores), tiempoMs }
}
