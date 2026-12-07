/**
 * =============================================================================
 *  PROBLEMA 3 · Nuestro algoritmo: RAMIFICACIÓN Y PODA
 * =============================================================================
 *
 *  IDEA GENERAL:
 *  - Explora diferentes órdenes de visita de los destinos.
 *  - Ordena las alternativas según el costo de sus aristas.
 *  - Prueba primero el destino más cercano.
 *  - Guarda la mejor ruta completa encontrada.
 *  - Descarta las ramas que no pueden mejorar la mejor solución.
 *
 *  FUNCIONAMIENTO:
 *  1. Calcular las distancias desde cada casilla hacia los destinos.
 *  2. Ordenar las alternativas de menor a mayor costo.
 *  3. Elegir un destino y agregarlo al recorrido actual.
 *  4. Continuar explorando mediante recursividad.
 *  5. Calcular una cota mínima para cada alternativa.
 *  6. Descartar la rama si su cota es igual o superior a la mejor distancia.
 *  7. Retroceder para probar otras alternativas.
 *
 *  CRITERIO DE PODA:
 *  Cota = Costo acumulado + distancia directa al inicio.
 *
 *  La distancia Manhattan cumple la desigualdad triangular. Por tanto,
 *  cualquier recorrido que todavía tenga destinos pendientes costará como
 *  mínimo esa cota para completar el regreso al inicio.
 *
 *  COMPLEJIDAD DE LAS FUNCIONES:
 *
 *  1. costo_arista_propia():
 *     O(1).
 *     Calcula la distancia Manhattan entre dos casillas.
 *
 *  2. explorar() [función interna]:
 *     O(n · n!).
 *     Explora las diferentes ramas mediante recursividad. En el peor caso
 *     puede recorrer todas las permutaciones posibles de los destinos.
 *
 *  3. resolver_ramificacion_poda():
 *     O(n · n!).
 *     Prepara las alternativas, ejecuta la búsqueda y devuelve la mejor ruta.
 *
 *  4. exigir_instancia_valida() [función importada]:
 *     O(n) esperado.
 *     Comprueba que el inicio y los destinos sean válidos y que no existan
 *     casillas repetidas.
 *
 *  5. Ordenamiento de alternativas:
 *     O(n² log n).
 *     Ordena los destinos por costo de arista para cada posible casilla actual.
 *
 *  COMPLEJIDAD TOTAL:
 *
 *  O(n · n!).
 *
 *  Donde n representa la cantidad de destinos, sin contar el inicio.
 *
 *  INDEPENDENCIA:
 *  - No utiliza programación dinámica.
 *  - No utiliza tablas de resultados parciales.
 *  - No importa ni utiliza funciones de Held-Karp.
 *  - Calcula sus propias distancias Manhattan.
 * =============================================================================
 */

import {
  exigir_instancia_valida,
  TAMANO_TABLERO,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/**
 * Calcula el costo de viajar de una casilla a otra.
 *
 * Esta función es independiente de la implementación de Held-Karp.
 */
function costo_arista_propia(origen: number, destino: number): number {
  const filaOrigen = Math.floor(origen / TAMANO_TABLERO)
  const columnaOrigen = origen % TAMANO_TABLERO

  const filaDestino = Math.floor(destino / TAMANO_TABLERO)
  const columnaDestino = destino % TAMANO_TABLERO

  return (
    Math.abs(filaOrigen - filaDestino) +
    Math.abs(columnaOrigen - columnaDestino)
  )
}

/**
 * Resuelve el TSP mediante Ramificación y Poda.
 *
 * Explora primero las alternativas con menor costo de arista y
 * descarta las ramas que no pueden mejorar la mejor ruta encontrada.
 */
export function resolver_ramificacion_poda(
  instancia: InstanciaTSP,
): ResultadoTSP {
  const inicioTiempo = performance.now()

  exigir_instancia_valida(instancia)

  const destinos = instancia.destinos
  const cantidadDestinos = destinos.length

  // Indica qué destinos ya fueron visitados.
  const visitados = Array<boolean>(cantidadDestinos).fill(false)

  // Almacena temporalmente el orden de visita actual.
  const rutaActual: number[] = []

  // Guarda la mejor solución encontrada.
  let mejorRuta: number[] = []
  let mejorDistancia = Infinity

  // Contadores de la búsqueda.
  let pasos = 0
  let podas = 0

  /**
   * Prepara las alternativas de cada casilla.
   *
   * Cada lista contiene los índices de los destinos ordenados
   * desde el menor costo de arista hasta el mayor.
   */
  const ordenesPorOrigen = new Map<number, number[]>()

  const origenes = [instancia.inicio, ...destinos]

  for (const origen of origenes) {
    const opciones = destinos.map((_, indice) => indice)

    opciones.sort((a, b) => {
      const costoA = costo_arista_propia(origen, destinos[a])
      const costoB = costo_arista_propia(origen, destinos[b])

      // Si los costos son iguales, se utiliza el índice de casilla
      // para mantener un orden determinista.
      return costoA - costoB || destinos[a] - destinos[b]
    })

    ordenesPorOrigen.set(origen, opciones)
  }

  /**
   * Explora los diferentes órdenes de visita.
   *
   * actual: casilla donde se encuentra el recorrido.
   * costoAcumulado: distancia recorrida hasta el momento.
   */
  function explorar(actual: number, costoAcumulado: number): void {
    // Si ya visitamos todos los destinos, cerrar el recorrido.
    if (rutaActual.length === cantidadDestinos) {
      const distanciaTotal =
        costoAcumulado +
        costo_arista_propia(actual, instancia.inicio)

      pasos++

      // Guardar el recorrido si es el más corto encontrado.
      if (distanciaTotal < mejorDistancia) {
        mejorDistancia = distanciaTotal

        mejorRuta = [
          instancia.inicio,
          ...rutaActual,
          instancia.inicio,
        ]
      }

      return
    }

    // Obtener los destinos ordenados por costo de arista.
    const opciones = ordenesPorOrigen.get(actual)

    if (!opciones) return

    for (const indice of opciones) {
      // Ignorar destinos que ya fueron visitados.
      if (visitados[indice]) continue

      const siguiente = destinos[indice]

      // Calcular el costo de agregar el siguiente destino.
      const nuevoCosto =
        costoAcumulado +
        costo_arista_propia(actual, siguiente)

      // Calcular una cota mínima para completar el recorrido.
      const cotaInferior =
        nuevoCosto +
        costo_arista_propia(siguiente, instancia.inicio)

      /**
       * PODA:
       *
       * Si la cota ya es igual o superior a la mejor distancia,
       * esta alternativa no puede producir una solución mejor.
       */
      if (cotaInferior >= mejorDistancia) {
        podas++
        continue
      }

      // Agregar el destino al recorrido.
      visitados[indice] = true
      rutaActual.push(siguiente)

      // Continuar explorando desde el nuevo destino.
      explorar(siguiente, nuevoCosto)

      // Retroceder para probar otras alternativas.
      rutaActual.pop()
      visitados[indice] = false
    }
  }

  // Iniciar la búsqueda desde la casilla inicial.
  explorar(instancia.inicio, 0)

  return {
    ruta: mejorRuta,
    distancia: mejorDistancia,
    tiempoMs: performance.now() - inicioTiempo,
    pasos,
    podas,
    completo: true,
  }
}
