/**
 * =============================================================================
 *  PROBLEMA 3 · Algoritmo de la comunidad: BACKTRACKING + RAMIFICACIÓN Y PODA
 * =============================================================================
 *
 *  IDEA GENERAL:
 *  - Resuelve el TSP mediante búsqueda recursiva y Backtracking.
 *  - Prueba destinos pendientes y retrocede para explorar otras alternativas.
 *  - Encuentra una ruta inicial mediante vecino más cercano.
 *  - Ordena candidatos por distancia para probar primero los más cercanos.
 *  - Utiliza una cota inferior basada en un Árbol de Expansión Mínima (MST).
 *  - Descarta ramas que no pueden mejorar la mejor solución encontrada.
 *
 *  COTA INFERIOR:
 *  costo acumulado
 *  + conexión mínima desde la posición actual a un destino pendiente
 *  + MST de los destinos pendientes
 *  + conexión mínima desde los destinos pendientes hasta el inicio.
 *
 *  ESTRUCTURA DE DATOS:
 *  - Matriz de adyacencia ponderada.
 *  - Arreglo booleano para marcar destinos visitados.
 *
 *  COMPLEJIDAD:
 *  - Peor caso: O(n² · n!).
 *  - Espacio auxiliar: O(n²).
 *
 *  El algoritmo es exacto si termina sin alcanzar el límite de tiempo.
 * =============================================================================
 */

import {
  exigir_instancia_valida,
  obtener_tamano_tablero,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

type MatrizAdyacencia = number[][]

/** Calcula la distancia Manhattan entre dos casillas. */
function costo_arista_comunidad(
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

/** Construye la matriz de adyacencia del algoritmo. */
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
      const distancia = costo_arista_comunidad(
        vertices[i],
        vertices[j],
        tamanoTablero,
      )

      matriz[i][j] = distancia
      matriz[j][i] = distancia
    }
  }

  return matriz
}

/**
 * Resuelve el TSP mediante Backtracking optimizado con Ramificación y Poda.
 */
export function resolver_backtracking_comunidad(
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
  const n = destinos.length
  const matriz = construir_matriz_adyacencia(instancia)

  let pasos = 0
  let podas = 0
  let tiempoAgotado = false

  /** Comprueba el límite de ejecución. */
  function tiempo_agotado(): boolean {
    if (tiempoAgotado) return true

    if (performance.now() - inicioTiempo >= limiteMs) {
      tiempoAgotado = true
    }

    return tiempoAgotado
  }

  /** Calcula la distancia de una ruta expresada mediante índices. */
  function distancia_de_indices(ruta: number[]): number {
    let distancia = 0

    for (let i = 0; i < ruta.length - 1; i++) {
      distancia += matriz[ruta[i]][ruta[i + 1]]
    }

    return distancia
  }

  if (n === 0) {
    return {
      ruta: [instancia.inicio, instancia.inicio],
      distancia: 0,
      tiempoMs: performance.now() - inicioTiempo,
      pasos: 1,
      podas: 0,
      completo: true,
    }
  }

  // Ruta válida de respaldo.
  const rutaRespaldo = [0, ...destinos.map((_, i) => i + 1), 0]

  let mejorRutaIndices = rutaRespaldo
  let mejorDistancia = distancia_de_indices(rutaRespaldo)

  /**
   * Ordena los destinos por distancia desde cada vértice.
   * Así se prueban primero las conexiones más cortas.
   */
  const ordenesPorOrigen: number[][] = Array.from(
    { length: n + 1 },
    (_, origen) =>
      Array.from({ length: n }, (_, indice) => indice).sort((a, b) => {
        const diferencia = matriz[origen][a + 1] - matriz[origen][b + 1]
        return diferencia !== 0 ? diferencia : a - b
      }),
  )

  /**
   * Construye una solución inicial mediante vecino más cercano.
   * Prueba cada destino como primera elección y conserva la mejor ruta.
   */
  function construir_solucion_inicial(): void {
    for (let primero = 0; primero < n; primero++) {
      if (tiempo_agotado()) return

      const visitados = Array<boolean>(n).fill(false)
      const ruta = [0]
      let actual = 0
      let costo = 0

      visitados[primero] = true
      actual = primero + 1
      ruta.push(actual)
      costo += matriz[0][actual]

      while (ruta.length <= n) {
        if (tiempo_agotado()) return

        let siguiente = -1

        for (const candidato of ordenesPorOrigen[actual]) {
          if (!visitados[candidato]) {
            siguiente = candidato
            break
          }
        }

        if (siguiente === -1) break

        visitados[siguiente] = true
        actual = siguiente + 1
        ruta.push(actual)
        costo += matriz[ruta[ruta.length - 2]][actual]
      }

      ruta.push(0)
      costo += matriz[actual][0]

      if (costo < mejorDistancia) {
        mejorDistancia = costo
        mejorRutaIndices = ruta
      }
    }
  }

  construir_solucion_inicial()

  /**
   * Calcula el MST de los destinos pendientes mediante Prim.
   * No almacena resultados anteriores.
   */
  function calcular_mst(visitados: boolean[]): number {
    const pendientes: number[] = []

    for (let i = 0; i < n; i++) {
      if (!visitados[i]) pendientes.push(i + 1)
    }

    if (pendientes.length <= 1) return 0

    const incluidos = Array<boolean>(pendientes.length).fill(false)
    const distancias = Array<number>(pendientes.length).fill(Infinity)

    distancias[0] = 0

    let totalMST = 0

    for (let paso = 0; paso < pendientes.length; paso++) {
      if (tiempo_agotado()) return Infinity

      let elegido = -1
      let menorDistancia = Infinity

      // Seleccionar el vértice más cercano al árbol actual.
      for (let i = 0; i < pendientes.length; i++) {
        if (!incluidos[i] && distancias[i] < menorDistancia) {
          menorDistancia = distancias[i]
          elegido = i
        }
      }

      if (elegido === -1) return Infinity

      incluidos[elegido] = true
      totalMST += menorDistancia

      // Actualizar las conexiones mínimas restantes.
      for (let i = 0; i < pendientes.length; i++) {
        if (incluidos[i]) continue

        const distancia = matriz[pendientes[elegido]][pendientes[i]]

        if (distancia < distancias[i]) {
          distancias[i] = distancia
        }
      }
    }

    return totalMST
  }

  /**
   * Calcula una cota inferior:
   * conexión desde el actual + MST pendiente + conexión al inicio.
   */
  function calcular_cota_inferior(
    actual: number,
    visitados: boolean[],
    costoAcumulado: number,
  ): number {
    let conexionDesdeActual = Infinity
    let conexionHastaInicio = Infinity
    let cantidadPendientes = 0

    for (let i = 0; i < n; i++) {
      if (visitados[i]) continue

      const indiceDestino = i + 1
      cantidadPendientes++

      conexionDesdeActual = Math.min(
        conexionDesdeActual,
        matriz[actual][indiceDestino],
      )

      conexionHastaInicio = Math.min(
        conexionHastaInicio,
        matriz[indiceDestino][0],
      )
    }

    if (cantidadPendientes === 0) {
      return costoAcumulado + matriz[actual][0]
    }

    const pesoMST = calcular_mst(visitados)

    return (
      costoAcumulado +
      conexionDesdeActual +
      pesoMST +
      conexionHastaInicio
    )
  }

  const visitados = Array<boolean>(n).fill(false)
  const rutaActual: number[] = []

  /** Explora recursivamente las rutas pendientes mediante Backtracking. */
  function explorar(
    actual: number,
    cantidadVisitados: number,
    costoAcumulado: number,
  ): void {
    if (tiempo_agotado()) return

    pasos++

    // Si todos los destinos fueron visitados, cerrar el recorrido.
    if (cantidadVisitados === n) {
      const distanciaTotal = costoAcumulado + matriz[actual][0]

      if (distanciaTotal < mejorDistancia) {
        mejorDistancia = distanciaTotal
        mejorRutaIndices = [0, ...rutaActual, 0]
      }

      return
    }

    // Descartar la rama si no puede mejorar la mejor solución.
    const cotaInferior = calcular_cota_inferior(
      actual,
      visitados,
      costoAcumulado,
    )

    if (tiempoAgotado) return

    if (cotaInferior >= mejorDistancia) {
      podas++
      return
    }

    // Probar los destinos pendientes por orden de distancia.
    for (const siguiente of ordenesPorOrigen[actual]) {
      if (tiempo_agotado()) return
      if (visitados[siguiente]) continue

      const indiceMatriz = siguiente + 1
      const nuevoCosto = costoAcumulado + matriz[actual][indiceMatriz]

      visitados[siguiente] = true
      rutaActual.push(indiceMatriz)

      explorar(
        indiceMatriz,
        cantidadVisitados + 1,
        nuevoCosto,
      )

      // Retroceder para probar otra alternativa.
      rutaActual.pop()
      visitados[siguiente] = false

      if (tiempoAgotado) return
    }
  }

  if (!tiempoAgotado) {
    explorar(0, 0, 0)
  }

  const ruta = mejorRutaIndices.map((indice) =>
    indice === 0 ? instancia.inicio : destinos[indice - 1],
  )

  return {
    ruta,
    distancia: mejorDistancia,
    tiempoMs: performance.now() - inicioTiempo,
    pasos,
    podas,
    completo: !tiempoAgotado,
    pospuesta: tiempoAgotado,
  }
}
