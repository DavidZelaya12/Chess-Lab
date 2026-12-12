/* Backtracking exhaustivo 

- Construye recorridos mediante búsqueda recursiva.
- Prueba cada destino que todavía no ha sido visitado.
- Al terminar una rama, retrocede para probar otra alternativa.
- Evalúa todas las permutaciones posibles de los destinos.

- V = cantidad total de vértices: inicio + destinos.
- n = cantidad de destinos, sin contar el inicio.
- Por tanto, V = n + 1.

*/

import { exigir_instancia_valida, construir_matriz_adyacencia, 
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/**
 * Cada llamada agrega un destino no visitado, explora la continuación y
 * después deshace la selección. No existe ninguna condición de poda:
 * todas las permutaciones se evalúan cuando la búsqueda termina.
 */
export function resolver_backtracking_exhaustivo(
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
  const visitados = Array<boolean>(cantidadDestinos).fill(false)
  const rutaActual: number[] = []

  if (cantidadDestinos === 0) {
    return {
      ruta: [instancia.inicio, instancia.inicio],
      distancia: 0,
      tiempoMs: performance.now() - inicioTiempo,
      pasos: 1,
      podas: 0,
      completo: true,
    }
  }

  let mejorRuta: number[] = []
  let mejorDistancia = Infinity
  let pasos = 0
  let tiempoAgotado = false

  /** Comprueba si se alcanzó el límite de ejecución. */
  function tiempo_agotado(): boolean {
    if (tiempoAgotado) return true

    if (performance.now() - inicioTiempo >= limiteMs) {
      tiempoAgotado = true
    }

    return tiempoAgotado
  }

  /** Calcula la distancia de una ruta completa de respaldo. */
  function calcular_distancia(ruta: number[]): number {
    let distancia = 0

    for (let i = 0; i < ruta.length - 1; i++) {
      const indiceOrigen =
        ruta[i] === instancia.inicio
          ? 0
          : destinos.indexOf(ruta[i]) + 1
      const indiceDestino =
        ruta[i + 1] === instancia.inicio
          ? 0
          : destinos.indexOf(ruta[i + 1]) + 1

      distancia += matriz[indiceOrigen][indiceDestino]
    }

    return distancia
  }

  // Ruta válida de respaldo por si el límite se alcanza antes de terminar.
  const rutaRespaldo = [
    instancia.inicio,
    ...destinos,
    instancia.inicio,
  ]

  mejorRuta = rutaRespaldo
  mejorDistancia = calcular_distancia(rutaRespaldo)

  /**
   * Explora todas las continuaciones posibles desde la casilla actual.
   * actualIndice: 0 representa el inicio; i + 1 representa destinos[i].
   * costoAcumulado: distancia de los tramos ya recorridos.
   */
  function explorar(actualIndice: number, costoAcumulado: number): void {
    if (tiempo_agotado()) return

    pasos++

    // Si todos los destinos fueron visitados, cerrar y evaluar la ruta.
    if (rutaActual.length === cantidadDestinos) {
      const distanciaTotal = costoAcumulado + matriz[actualIndice][0]

      if (distanciaTotal < mejorDistancia) {
        mejorDistancia = distanciaTotal
        mejorRuta = [instancia.inicio, ...rutaActual, instancia.inicio]
      }

      return
    }

    // Probar cada destino en el orden original, sin heurísticas ni poda.
    for (let indice = 0; indice < cantidadDestinos; indice++) {
      if (tiempo_agotado()) return
      if (visitados[indice]) continue

      visitados[indice] = true
      rutaActual.push(destinos[indice])

      explorar(
        indice + 1,
        costoAcumulado + matriz[actualIndice][indice + 1],
      )

      // Backtracking: deshacer la selección para probar otra alternativa.
      rutaActual.pop()
      visitados[indice] = false

      if (tiempoAgotado) return
    }
  }

  explorar(0, 0)

  return {
    ruta: mejorRuta,
    distancia: mejorDistancia,
    tiempoMs: performance.now() - inicioTiempo,
    pasos,
    podas: 0,
    completo: !tiempoAgotado,
    pospuesta: tiempoAgotado,
  }
}
