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
 *  TABLERO:
 *  - Admite tamaños desde 6×6 hasta 10×10.
 *  - La cantidad de destinos permitida es de 0 a 12.
 *  - Las distancias se calculan independientemente de Held-Karp.
 *
 *  LÍMITE DE EJECUCIÓN:
 *  - Puede recibir un límite de tiempo mediante las opciones.
 *  - En el benchmark se utilizará un máximo de 60 segundos.
 *  - Si alcanza el límite, devuelve una ruta válida y marca la ejecución
 *    como incompleta y pospuesta.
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
  obtener_tamano_tablero,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/**
 * Calcula el costo de viajar de una casilla a otra.
 *
 * Esta función es independiente de la implementación de Held-Karp.
 */
function costo_arista_propia(
  origen: number,
  destino: number,
  tamanoTablero: number,
): number {
  const filaOrigen = Math.floor(origen / tamanoTablero)
  const columnaOrigen = origen % tamanoTablero

  const filaDestino = Math.floor(destino / tamanoTablero)
  const columnaDestino = destino % tamanoTablero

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
 *
 * Si se proporciona un límite de tiempo y se alcanza, devuelve una ruta
 * válida, pero indica que la búsqueda quedó pospuesta.
 */
export function resolver_ramificacion_poda(
  instancia: InstanciaTSP,
  opciones: { limiteMs?: number } = {},
): ResultadoTSP {
  const inicioTiempo = performance.now()

  exigir_instancia_valida(instancia)

  const limiteMs = opciones.limiteMs ?? Infinity

  if (limiteMs < 0 || Number.isNaN(limiteMs)) {
    throw new RangeError('El límite de tiempo debe ser un número no negativo.')
  }

  const destinos = instancia.destinos
  const cantidadDestinos = destinos.length
  const tamanoTablero = obtener_tamano_tablero(instancia)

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

  // Indica si se alcanzó el límite de tiempo.
  let tiempoAgotado = false

  /**
   * Comprueba si se alcanzó el límite de ejecución.
   */
  function tiempo_agotado(): boolean {
    if (tiempoAgotado) return true

    if (performance.now() - inicioTiempo >= limiteMs) {
      tiempoAgotado = true
    }

    return tiempoAgotado
  }

  /**
   * Calcula la distancia de una ruta utilizando exclusivamente
   * el cálculo de aristas de nuestro algoritmo.
   */
  function calcular_distancia_propia(ruta: number[]): number {
    let distancia = 0

    for (let i = 0; i < ruta.length - 1; i++) {
      distancia += costo_arista_propia(
        ruta[i],
        ruta[i + 1],
        tamanoTablero,
      )
    }

    return distancia
  }

  /**
   * Devuelve una ruta válida si se alcanza el límite.
   *
   * Si ya se encontró una solución completa, conserva la mejor.
   * Si todavía no se encontró ninguna, utiliza el orden original
   * de los destinos como recorrido válido de respaldo.
   */
  function devolver_pospuesta(): ResultadoTSP {
    const rutaRespaldo = [
      instancia.inicio,
      ...destinos,
      instancia.inicio,
    ]

    const tieneMejorRuta = mejorRuta.length > 0

    const ruta = tieneMejorRuta ? mejorRuta : rutaRespaldo

    const distancia = tieneMejorRuta
      ? mejorDistancia
      : calcular_distancia_propia(ruta)

    return {
      ruta,
      distancia,
      tiempoMs: performance.now() - inicioTiempo,
      pasos,
      podas,
      completo: false,
      pospuesta: true,
    }
  }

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
      const costoA = costo_arista_propia(
        origen,
        destinos[a],
        tamanoTablero,
      )

      const costoB = costo_arista_propia(
        origen,
        destinos[b],
        tamanoTablero,
      )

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
    if (tiempo_agotado()) return

    // Si ya visitamos todos los destinos, cerrar el recorrido.
    if (rutaActual.length === cantidadDestinos) {
      const distanciaTotal =
        costoAcumulado +
        costo_arista_propia(
          actual,
          instancia.inicio,
          tamanoTablero,
        )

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
      if (tiempo_agotado()) return

      // Ignorar destinos que ya fueron visitados.
      if (visitados[indice]) continue

      const siguiente = destinos[indice]

      // Calcular el costo de agregar el siguiente destino.
      const nuevoCosto =
        costoAcumulado +
        costo_arista_propia(
          actual,
          siguiente,
          tamanoTablero,
        )

      // Calcular una cota mínima para completar el recorrido.
      const cotaInferior =
        nuevoCosto +
        costo_arista_propia(
          siguiente,
          instancia.inicio,
          tamanoTablero,
        )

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

      if (tiempoAgotado) return
    }
  }

  // Iniciar la búsqueda desde la casilla inicial.
  explorar(instancia.inicio, 0)

  // Si se alcanzó el límite, devolver el mejor resultado válido disponible.
  if (tiempoAgotado) {
    return devolver_pospuesta()
  }

  return {
    ruta: mejorRuta,
    distancia: mejorDistancia,
    tiempoMs: performance.now() - inicioTiempo,
    pasos,
    podas,
    completo: true,
  }
}
