/**
 * =============================================================================
 *  PROBLEMA 3 · Algoritmo de la comunidad: HELD-KARP
 * =============================================================================
 *
 *  Referencia:
 *  - M. Held y R. M. Karp (1962). "A Dynamic Programming Approach to
 *    Sequencing Problems". Journal of the Society for Industrial and
 *    Applied Mathematics, 10(1), 196-210.
 *
 *  IDEA GENERAL:
 *  - Resuelve el TSP mediante programación dinámica.
 *  - Guarda la menor distancia para visitar un subconjunto de destinos
 *    y terminar en un destino específico.
 *  - Reutiliza esos resultados para construir recorridos más grandes.
 *  - Al final agrega la distancia de regreso al punto de partida.
 *
 *  DEFINICIÓN DE TAMAÑOS:
 *  - V = cantidad total de vértices: inicio + destinos.
 *  - n = cantidad de destinos, sin contar el inicio.
 *  - Por tanto, V = n + 1.
 *
 *  ESTRUCTURA DE DATOS:
 *  - Utiliza una matriz de adyacencia ponderada de V × V.
 *  - Construir la matriz: O(V²) tiempo y O(V²) espacio.
 *  - Consultar matriz[i][j]: O(1) tiempo.
 *
 *  COMPLEJIDAD:
 *
 *  1. construir_matriz_adyacencia(): O(V²).
 *     Calcula una vez la distancia entre cada par de vértices.
 *
 *  2. resolver_held_karp(): O(n² · 2ⁿ), equivalente a O(V² · 2^V).
 *     - Inicializar las tablas dp y anterior: O(n · 2ⁿ).
 *     - Evaluar estados y transiciones: O(n² · 2ⁿ).
 *     - Seleccionar el último destino y reconstruir la ruta: O(n).
 *
 *  MEJOR Y PEOR CASO:
 *  - Para n ≥ 1, ambos tienen el mismo orden Θ(V² · 2^V).
 *  - El grafo es completo y el algoritmo recorre las máscaras y los estados
 *    de programación dinámica; no depende de una poda que reduzca ramas.
 *  - Si n = 0, resuelve el caso especial en O(1).
 *
 *  La dimensión del tablero no determina estas complejidades. El algoritmo
 *  trabaja con la cantidad de destinos y las distancias entre los vértices.
 * =============================================================================
 */

import {
  distancia_manhattan,
  exigir_instancia_valida,
  obtener_tamano_tablero,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/** Matriz ponderada: matriz[i][j] contiene la distancia entre dos vértices. */
type MatrizAdyacencia = number[][]

/**
 * Construye la matriz de adyacencia propia de Held-Karp.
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
      const distancia = distancia_manhattan(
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
 * Resuelve el TSP utilizando programación dinámica Held-Karp.
 *
 * Cada estado guarda la menor distancia necesaria para:
 * 1. Salir del inicio.
 * 2. Visitar los destinos indicados por la máscara.
 * 3. Terminar en un destino específico.
 *
 * Si se proporciona un límite de tiempo y se alcanza, devuelve una ruta
 * válida, pero indica que la búsqueda quedó pospuesta.
 */
export function resolver_held_karp(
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

  // CASO ESPECIAL: si no hay destinos, el recorrido es el inicio y su regreso.
  if (n === 0) {
    return {
      ruta: [instancia.inicio, instancia.inicio],
      distancia: 0,
      tiempoMs: performance.now() - inicioTiempo,
      pasos: 0,
      completo: true,
    }
  }

  // Se prepara una ruta válida por si se alcanza el límite de tiempo.
  const rutaInicial = [
    instancia.inicio,
    ...destinos,
    instancia.inicio,
  ]

  // La ruta de respaldo utiliza los índices 0, 1, ..., n y vuelve al 0.
  let distanciaInicial = 0

  for (let i = 0; i < n; i++) {
    distanciaInicial += matriz[i][i + 1]
  }

  distanciaInicial += matriz[n][0]

  /**
   * Devuelve una ruta válida cuando se alcanza el límite de ejecución.
   * La ruta inicial no necesariamente es óptima.
   */
  function devolver_pospuesta(): ResultadoTSP {
    return {
      ruta: rutaInicial,
      distancia: distanciaInicial,
      tiempoMs: performance.now() - inicioTiempo,
      pasos,
      completo: false,
      pospuesta: true,
    }
  }

  // Comprueba si se alcanzó el límite de tiempo establecido.
  function tiempo_agotado(): boolean {
    return performance.now() - inicioTiempo >= limiteMs
  }

  // Cada combinación de destinos se representa mediante una máscara binaria.
  const totalMascaras = 1 << n

  // dp[mascara][ultimo] guarda la menor distancia del recorrido parcial.
  const dp: number[][] = Array.from(
    { length: totalMascaras },
    () => Array<number>(n).fill(Infinity),
  )

  // anterior permite reconstruir el recorrido óptimo al finalizar.
  const anterior: number[][] = Array.from(
    { length: totalMascaras },
    () => Array<number>(n).fill(-1),
  )

  // PASO 1: calcular las distancias desde el inicio hacia cada destino.
  for (let i = 0; i < n; i++) {
    if (tiempo_agotado()) return devolver_pospuesta()

    const mascara = 1 << i

    dp[mascara][i] = matriz[0][i + 1]

    pasos++
  }

  // PASO 2: construir recorridos parciales cada vez más grandes.
  for (let mascara = 1; mascara < totalMascaras; mascara++) {
    if (tiempo_agotado()) return devolver_pospuesta()

    for (let ultimo = 0; ultimo < n; ultimo++) {
      if (tiempo_agotado()) return devolver_pospuesta()

      const bitUltimo = 1 << ultimo

      // El destino final debe estar incluido en la máscara.
      if ((mascara & bitUltimo) === 0) continue

      const distanciaActual = dp[mascara][ultimo]

      if (!Number.isFinite(distanciaActual)) continue

      // Intentar agregar cada destino que todavía no se ha visitado.
      for (let siguiente = 0; siguiente < n; siguiente++) {
        if (tiempo_agotado()) return devolver_pospuesta()

        const bitSiguiente = 1 << siguiente

        if ((mascara & bitSiguiente) !== 0) continue

        const nuevaMascara = mascara | bitSiguiente

        const nuevaDistancia =
          distanciaActual + matriz[ultimo + 1][siguiente + 1]

        pasos++

        // Guardar únicamente la distancia más pequeña.
        if (nuevaDistancia < dp[nuevaMascara][siguiente]) {
          dp[nuevaMascara][siguiente] = nuevaDistancia
          anterior[nuevaMascara][siguiente] = ultimo
        }
      }
    }
  }

  // PASO 3: todos los destinos ya fueron visitados.
  const mascaraCompleta = totalMascaras - 1

  let mejorDistancia = Infinity
  let mejorUltimo = -1

  // Buscar cuál destino permite regresar al inicio con menor distancia.
  for (let ultimo = 0; ultimo < n; ultimo++) {
    if (tiempo_agotado()) return devolver_pospuesta()

    const distanciaTotal =
      dp[mascaraCompleta][ultimo] + matriz[ultimo + 1][0]

    pasos++

    if (distanciaTotal < mejorDistancia) {
      mejorDistancia = distanciaTotal
      mejorUltimo = ultimo
    }
  }

  if (mejorUltimo === -1 || !Number.isFinite(mejorDistancia)) {
    throw new Error('No se pudo encontrar un recorrido para el TSP.')
  }

  // PASO 4: reconstruir el orden de visita utilizando los destinos anteriores.
  const ordenInverso: number[] = []

  let mascaraActual = mascaraCompleta
  let ultimoActual = mejorUltimo

  while (ultimoActual !== -1) {
    if (tiempo_agotado()) return devolver_pospuesta()

    ordenInverso.push(destinos[ultimoActual])

    const ultimoAnterior = anterior[mascaraActual][ultimoActual]

    // Quitar de la máscara el destino que acabamos de reconstruir.
    mascaraActual ^= 1 << ultimoActual

    ultimoActual = ultimoAnterior
  }

  // Invertir el orden para obtener el recorrido desde el inicio.
  const ordenVisita = ordenInverso.reverse()

  // El recorrido comienza y termina en la misma casilla.
  const ruta = [
    instancia.inicio,
    ...ordenVisita,
    instancia.inicio,
  ]

  return {
    ruta,
    distancia: mejorDistancia,
    tiempoMs: performance.now() - inicioTiempo,
    pasos,
    completo: true,
  }
}
