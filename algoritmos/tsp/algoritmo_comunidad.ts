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
 *  Idea:
 *  - Utiliza programación dinámica para resolver el TSP.
 *  - Guarda la mejor distancia para visitar un grupo de destinos y terminar
 *    en un destino específico.
 *  - Reutiliza esos resultados para construir recorridos más grandes.
 *  - Al final agrega la distancia de regreso al punto de partida.
 *
 *  Complejidad:
 *  - Tiempo: O(n² · 2ⁿ).
 *
 *  Donde n representa la cantidad de destinos, sin contar el inicio.
 * =============================================================================
 */

import {
  distancia_manhattan,
  exigir_instancia_valida,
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
 */
export function resolver_held_karp(
  instancia: InstanciaTSP,
): ResultadoTSP {
  const inicioTiempo = performance.now()

  exigir_instancia_valida(instancia)

  const destinos = instancia.destinos
  const n = destinos.length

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

  let pasos = 0

  // PASO 1: calcular las distancias desde el inicio hacia cada destino.
  for (let i = 0; i < n; i++) {
    const mascara = 1 << i

    dp[mascara][i] = distancia_manhattan(
      instancia.inicio,
      destinos[i],
    )

    pasos++
  }

  // PASO 2: construir recorridos parciales cada vez más grandes.
  for (let mascara = 1; mascara < totalMascaras; mascara++) {
    for (let ultimo = 0; ultimo < n; ultimo++) {
      const bitUltimo = 1 << ultimo

      // El destino final debe estar incluido en la máscara.
      if ((mascara & bitUltimo) === 0) continue

      const distanciaActual = dp[mascara][ultimo]

      if (!Number.isFinite(distanciaActual)) continue

      // Intentar agregar cada destino que todavía no se ha visitado.
      for (let siguiente = 0; siguiente < n; siguiente++) {
        const bitSiguiente = 1 << siguiente

        if ((mascara & bitSiguiente) !== 0) continue

        const nuevaMascara = mascara | bitSiguiente

        const nuevaDistancia =
          distanciaActual +
          distancia_manhattan(destinos[ultimo], destinos[siguiente])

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
    const distanciaTotal =
      dp[mascaraCompleta][ultimo] +
      distancia_manhattan(destinos[ultimo], instancia.inicio)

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
