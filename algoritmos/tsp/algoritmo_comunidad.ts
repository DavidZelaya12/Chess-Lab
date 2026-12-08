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
 *  - Utiliza programación dinámica para resolver el TSP.
 *  - Guarda la mejor distancia para visitar un grupo de destinos y terminar
 *    en un destino específico.
 *  - Reutiliza esos resultados para construir recorridos más grandes.
 *  - Al final agrega la distancia de regreso al punto de partida.
 *
 *  El algoritmo admite tableros desde 6×6 hasta 10×10.
 *  La cantidad de destinos permitida es de 0 a 12.
 *
 *  COMPLEJIDAD DE LAS FUNCIONES:
 *
 *  1. resolver_held_karp():
 *     O(n² · 2ⁿ).
 *     Calcula las combinaciones de destinos, almacena sus mejores distancias
 *     y reconstruye el recorrido óptimo.
 *
 *  2. distancia_manhattan() [función importada]:
 *     O(1).
 *     Calcula la distancia entre dos casillas mediante operaciones
 *     aritméticas constantes.
 *
 *  3. exigir_instancia_valida() [función importada]:
 *     O(n) esperado.
 *     Comprueba que el inicio y los destinos sean válidos y que no existan
 *     casillas repetidas.
 *
 *  COMPLEJIDAD DE LAS ETAPAS INTERNAS:
 *
 *  - Inicialización de las tablas dp y anterior:
 *    O(n · 2ⁿ).
 *
 *  - Evaluación de combinaciones y transiciones:
 *    O(n² · 2ⁿ).
 *
 *  - Selección del último destino:
 *    O(n).
 *
 *  - Reconstrucción del recorrido:
 *    O(n).
 *
 *  COMPLEJIDAD TOTAL:
 *
 *  O(n² · 2ⁿ).
 *
 *  Donde n representa la cantidad de destinos, sin contar el inicio.
 *
 *  El tamaño del tablero no modifica esta complejidad, ya que el algoritmo
 *  trabaja con la cantidad de destinos y sus distancias.
 *
 *  La evaluación de combinaciones es la etapa que determina la complejidad
 *  total del algoritmo.
 * =============================================================================
 */

import {
  calcular_distancia_ruta,
  distancia_manhattan,
  exigir_instancia_valida,
  obtener_tamano_tablero,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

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
  const tamanoTablero = obtener_tamano_tablero(instancia)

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

  const distanciaInicial = calcular_distancia_ruta(
    rutaInicial,
    tamanoTablero,
  )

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

    dp[mascara][i] = distancia_manhattan(
      instancia.inicio,
      destinos[i],
      tamanoTablero,
    )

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
          distanciaActual +
          distancia_manhattan(
            destinos[ultimo],
            destinos[siguiente],
            tamanoTablero,
          )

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
      dp[mascaraCompleta][ultimo] +
      distancia_manhattan(
        destinos[ultimo],
        instancia.inicio,
        tamanoTablero,
      )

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
