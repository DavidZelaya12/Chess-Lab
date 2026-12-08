/**
 * =============================================================================
 *  PROBLEMA 3 · Nuestro algoritmo: RAMIFICACIÓN Y PODA
 * =============================================================================
 *
 *  IDEA GENERAL:
 *  - Explora diferentes órdenes de visita de los destinos mediante
 *    recursividad y backtracking.
 *  - Ordena las alternativas según el costo de sus aristas.
 *  - Prueba primero el destino más cercano.
 *  - Guarda la mejor ruta completa encontrada.
 *  - Descarta las ramas que no pueden mejorar la mejor solución.
 *
 *  CRITERIO DE PODA:
 *  Cota = Costo acumulado + distancia directa al inicio.
 *
 *  La distancia Manhattan cumple la desigualdad triangular. Por tanto,
 *  cualquier recorrido que todavía tenga destinos pendientes costará como
 *  mínimo esa cota para completar el regreso al inicio.
 *
 *  DEFINICIÓN DE TAMAÑOS:
 *  - V = cantidad total de vértices: inicio + destinos.
 *  - n = cantidad de destinos, sin contar el inicio.
 *  - Por tanto, V = n + 1.
 *
 *  ESTRUCTURA DE DATOS:
 *  - Utiliza su propia matriz de adyacencia ponderada de V × V.
 *  - Construir la matriz: O(V²) tiempo y O(V²) espacio.
 *  - Consultar matriz[i][j]: O(1) tiempo.
 *  - Ordenar las alternativas de cada origen: O(V² · log V) tiempo total.
 *
 *  COMPLEJIDAD:
 *
 *  1. costo_arista_propia(): O(1) por cálculo de distancia.
 *
 *  2. construir_matriz_adyacencia(): O(V²).
 *     Calcula una vez la distancia entre cada par de vértices.
 *
 *  3. Preparar ordenesPorOrigen: O(V² · log V).
 *     Ordena los n destinos para cada uno de los V posibles orígenes.
 *
 *  4. explorar() / resolver_ramificacion_poda():
 *     - Mejor escenario, si la poda descarta casi todas las ramas después
 *       de encontrar una ruta completa: O(V² · log V), dominado por la
 *       preparación de la matriz y el ordenamiento de alternativas.
 *     - Peor escenario, si la poda no descarta ramas: O(n · n!), equivalente
 *       a O(V!), porque puede explorar todos los órdenes de visita.
 *
 *  INDEPENDENCIA:
 *  - No utiliza programación dinámica ni tablas de Held-Karp.
 *  - Construye su propia matriz y calcula sus propias distancias Manhattan.
 *  - La matriz permite consultas O(1), pero no elimina el peor caso
 *    factorial propio de la búsqueda por ramificación y poda.
 *
 *  TABLERO Y EJECUCIÓN:
 *  - Admite tableros desde 6×6 hasta 10×10 y de 0 a 12 destinos.
 *  - Puede recibir un límite de tiempo mediante las opciones.
 *  - Si alcanza el límite, devuelve una ruta válida y marca la ejecución
 *    como incompleta y pospuesta.
 * =============================================================================
 */

import {
  exigir_instancia_valida,
  obtener_tamano_tablero,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/** Matriz ponderada: matriz[i][j] contiene la distancia entre dos vértices. */
type MatrizAdyacencia = number[][]

/**
 * Calcula el costo de viajar de una casilla a otra.
 *
 * Esta función se utiliza únicamente para construir la matriz propia
 * de Ramificación y Poda. Después de construirla, las distancias se
 * consultan directamente en la matriz.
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
 * Construye la matriz de adyacencia propia de Ramificación y Poda.
 *
 * El índice 0 representa el inicio y los índices 1..n representan
 * los destinos en el mismo orden recibido en la instancia.
 * La matriz es simétrica porque la distancia Manhattan no es dirigida.
 */
function construir_matriz_adyacencia(
  instancia: InstanciaTSP,
): MatrizAdyacencia {
  const vertices = [instancia.inicio, ...instancia.destinos]
  const tamanoTablero = obtener_tamano_tablero(instancia)
  const cantidadVertices = vertices.length

  const matriz: MatrizAdyacencia = Array.from(
    { length: cantidadVertices },
    () => Array<number>(cantidadVertices).fill(0),
  )

  for (let i = 0; i < cantidadVertices; i++) {
    for (let j = i + 1; j < cantidadVertices; j++) {
      const costo = costo_arista_propia(
        vertices[i],
        vertices[j],
        tamanoTablero,
      )

      matriz[i][j] = costo
      matriz[j][i] = costo
    }
  }

  return matriz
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
  const matriz = construir_matriz_adyacencia(instancia)

  // El índice 0 representa el inicio; el índice i + 1 representa destinos[i].
  const indicePorCasilla = new Map<number, number>([
    [instancia.inicio, 0],
    ...destinos.map((destino, indice) => [destino, indice + 1] as const),
  ])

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
      const indiceOrigen = indicePorCasilla.get(ruta[i])
      const indiceDestino = indicePorCasilla.get(ruta[i + 1])

      if (indiceOrigen === undefined || indiceDestino === undefined) {
        throw new Error('La ruta contiene una casilla que no pertenece a la matriz.')
      }

      distancia += matriz[indiceOrigen][indiceDestino]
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
    const indiceOrigen = indicePorCasilla.get(origen)

    if (indiceOrigen === undefined) {
      throw new Error('El origen no pertenece a la matriz de adyacencia.')
    }

    const opciones = destinos.map((_, indice) => indice)

    opciones.sort((a, b) => {
      const costoA = matriz[indiceOrigen][a + 1]
      const costoB = matriz[indiceOrigen][b + 1]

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
      const indiceActual = indicePorCasilla.get(actual)

      if (indiceActual === undefined) {
        throw new Error('La casilla actual no pertenece a la matriz de adyacencia.')
      }

      const distanciaTotal =
        costoAcumulado + matriz[indiceActual][0]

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
      const indiceActual = indicePorCasilla.get(actual)
      const indiceSiguiente = indice + 1

      if (indiceActual === undefined) {
        throw new Error('La casilla actual no pertenece a la matriz de adyacencia.')
      }

      // Calcular el costo de agregar el siguiente destino mediante la matriz.
      const nuevoCosto =
        costoAcumulado + matriz[indiceActual][indiceSiguiente]

      // Calcular una cota mínima para completar el recorrido.
      const cotaInferior =
        nuevoCosto + matriz[indiceSiguiente][0]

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
