/**
 * =============================================================================
 *  COLORACIÓN DE GRAFOS · Algoritmo de la comunidad: DSATUR
 * =============================================================================
 *
 *  Algoritmo aprobado por la comunidad contra el que se compara nuestro
 *  algoritmo (`resolver_dsatur_ba` en coloracion_grafos.ts).
 *
 *  Referencia
 *  - D. Brélaz (1979). "New methods to color the vertices of a graph".
 *    Communications of the ACM 22(4), 251–256.
 *
 *  Idea
 *  - Colorea un vértice a la vez y nunca cambia una decisión (es voraz).
 *  - Elige primero el vértice más restringido: el de mayor saturación, es
 *    decir, el que ve más colores distintos entre sus vecinos.
 *  - Le asigna el menor color que ningún vecino tenga.
 *
 *  Garantía: da una coloración propia, pero no siempre la mínima. Es exacto en
 *  grafos bipartitos; en general es una heurística.
 *
 *  Complejidad: O(V² + E) tiempo con esta implementación (V selecciones de
 *  O(V) y, en total, O(E) actualizaciones de saturación).
 * =============================================================================
 */
import {
  contar_colores,
  crear_estado,
  pintar,
  seleccionar_vertice,
  type Estado,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

/**
 * Colorea con DSATUR todos los vértices que sigan sin color en `estado`.
 * Está separado de `resolver_dsatur` para poder completar una coloración
 * parcial (lo usa la variante de las n reinas).
 * Complejidad: O(V² + E).
 */
export function completar_dsatur(grafo: Grafo, estado: Estado): void {
  while (estado.sinColorear > 0) {
    const v = seleccionar_vertice(grafo, estado)
    let color = 1
    while (estado.usos[v][color] > 0) color++
    pintar(grafo, estado, v, color)
  }
}

/** DSATUR original. Complejidad: O(V² + E). */
export function resolver_dsatur(grafo: Grafo): ResultadoColoracion {
  const inicio = performance.now()
  const estado = crear_estado(grafo)
  completar_dsatur(grafo, estado)
  return {
    colores: estado.colores,
    numColores: contar_colores(estado.colores),
    tiempoMs: performance.now() - inicio,
    // No hay árbol de búsqueda: cada decisión es definitiva.
    pasos: 0,
  }
}
