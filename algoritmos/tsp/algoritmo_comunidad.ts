
// Algoritmo de la comunidad: Backtracking con poda mediante MST.
import {
  construir_matriz_adyacencia,
  exigir_instancia_valida,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

export function resolver_backtracking_comunidad(
  instancia: InstanciaTSP,
  opciones: { limiteMs?: number } = {},
): ResultadoTSP {
  const inicioTiempo = performance.now()
  exigir_instancia_valida(instancia)

  const limiteMs = opciones.limiteMs ?? Infinity
  if (limiteMs < 0 || Number.isNaN(limiteMs))
    throw new RangeError('El límite de tiempo debe ser un número no negativo.')

  const destinos = instancia.destinos
  const cantidadDestinos = destinos.length
  const matriz = construir_matriz_adyacencia(instancia)
  let pasos = 0, podas = 0, tiempoAgotado = false

  const tiempo_agotado = () => {
    if (!tiempoAgotado && performance.now() - inicioTiempo >= limiteMs) tiempoAgotado = true
    return tiempoAgotado
  }

  if (cantidadDestinos === 0) return {
    ruta: [instancia.inicio, instancia.inicio], distancia: 0,
    tiempoMs: performance.now() - inicioTiempo, pasos: 1, podas: 0, completo: true,
  }

  const distancia_indices = (ruta: number[]) => {
    let distancia = 0
    for (let i = 0; i < ruta.length - 1; i++) distancia += matriz[ruta[i]][ruta[i + 1]]
    return distancia
  }

  let mejorRuta = [0, ...destinos.map((_, i) => i + 1), 0]
  let mejorDistancia = distancia_indices(mejorRuta)

  const ordenes = Array.from({ length: cantidadDestinos + 1 }, (_, origen) =>
    Array.from({ length: cantidadDestinos }, (_, i) => i).sort((a, b) =>
      matriz[origen][a + 1] - matriz[origen][b + 1] || a - b,
    ),
  )

  for (let primero = 0; primero < cantidadDestinos; primero++) {
    if (tiempo_agotado()) break
    const visitados = Array<boolean>(cantidadDestinos).fill(false)
    const ruta = [0]
    let actual = primero + 1, costo = matriz[0][primero + 1]
    visitados[primero] = true
    ruta.push(actual)

    while (ruta.length <= cantidadDestinos) {
      if (tiempo_agotado()) break

      const siguiente = ordenes[actual].find((i) => !visitados[i])
      if (siguiente === undefined) break

      visitados[siguiente] = true
      const proximo = siguiente + 1
      costo += matriz[actual][proximo]
      actual = proximo
      ruta.push(actual)
    }

    if (tiempoAgotado) break
    ruta.push(0)
    costo += matriz[actual][0]

    if (costo < mejorDistancia) {
      mejorRuta = ruta
      mejorDistancia = costo
    }
  }

  function calcular_mst(visitados: boolean[]): number {
    const pendientes = destinos.map((_, i) => i + 1).filter((i) => !visitados[i - 1])
    if (pendientes.length <= 1) return 0

    const incluidos = Array<boolean>(pendientes.length).fill(false)
    const distancias = Array<number>(pendientes.length).fill(Infinity)
    distancias[0] = 0
    let total = 0

    for (let paso = 0; paso < pendientes.length; paso++) {
      if (tiempo_agotado()) return Infinity

      let elegido = -1

      for (let i = 0; i < pendientes.length; i++) {
        if (!incluidos[i] && (elegido === -1 || distancias[i] < distancias[elegido])) elegido = i
      }

      incluidos[elegido] = true
      total += distancias[elegido]

      for (let i = 0; i < pendientes.length; i++) {
        if (!incluidos[i]) distancias[i] = Math.min(distancias[i], matriz[pendientes[elegido]][pendientes[i]])
      }
    }
    return total
  }

  function calcular_cota_inferior(actual: number, visitados: boolean[], costo: number): number {
    let desde = Infinity, hasta = Infinity, pendientes = 0

    for (let i = 0; i < cantidadDestinos; i++) {
      if (visitados[i]) continue
      pendientes++
      desde = Math.min(desde, matriz[actual][i + 1])
      hasta = Math.min(hasta, matriz[i + 1][0])
    }

    return pendientes ? costo + desde + calcular_mst(visitados) + hasta : costo + matriz[actual][0]
  }

  const visitados = Array<boolean>(cantidadDestinos).fill(false)
  const rutaActual: number[] = []

  function explorar(actual: number, cantidad: number, costo: number): void {
    if (tiempo_agotado()) return
    pasos++

    if (cantidad === cantidadDestinos) {
      const distancia = costo + matriz[actual][0]

      if (distancia < mejorDistancia) {
        mejorRuta = [0, ...rutaActual, 0]
        mejorDistancia = distancia
      }
      return
    }

    if (calcular_cota_inferior(actual, visitados, costo) >= mejorDistancia) {
      if (!tiempoAgotado) podas++
      return
    }
    if (tiempoAgotado) return

    for (const siguiente of ordenes[actual]) {
      if (tiempo_agotado()) return
      if (visitados[siguiente]) continue

      const indice = siguiente + 1
      visitados[siguiente] = true
      rutaActual.push(indice)

      explorar(indice, cantidad + 1, costo + matriz[actual][indice])
      rutaActual.pop()
      visitados[siguiente] = false

      if (tiempoAgotado) return
    }
  }

  if (!tiempoAgotado) explorar(0, 0, 0)

  return {
    ruta: mejorRuta.map((i) => i === 0 ? instancia.inicio : destinos[i - 1]),
    distancia: mejorDistancia, tiempoMs: performance.now() - inicioTiempo,
    pasos, podas, completo: !tiempoAgotado, pospuesta: tiempoAgotado,
  }
}
