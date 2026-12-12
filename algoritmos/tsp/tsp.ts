/**
 * Problema 3 · Viajante de Comercio (TSP).
 * Tablero de 6×6 a 10×10, distancia Manhattan y recorrido cerrado.
 * Casilla = fila * tamaño + columna; en 8×8, 0 = a8 y 63 = h1.
 */
export const TAMANO_TABLERO = 8
export const TOTAL_CASILLAS = TAMANO_TABLERO ** 2
export const MIN_TAMANO_TABLERO = 6
export const MAX_TAMANO_TABLERO = 10
export const MIN_DESTINOS = 0
export const MAX_DESTINOS = 12
export const LIMITE_EJECUCION_MS = 25_000
export const LIMITE_BENCHMARK_MS = LIMITE_EJECUCION_MS

export interface InstanciaTSP {
  tamanoTablero?: number
  inicio: number
  destinos: number[]
}

export interface ResultadoTSP {
  ruta: number[]
  distancia: number
  tiempoMs: number
  pasos: number
  podas?: number
  completo: boolean
  pospuesta?: boolean
}

export interface VerificacionTSP {
  valida: boolean
  errores: string[]
  distanciaCalculada: number | null
}

export type MatrizAdyacencia = number[][]

export function obtener_tamano_tablero(i: InstanciaTSP): number {
  return i.tamanoTablero ?? TAMANO_TABLERO
}

export function total_casillas(n = TAMANO_TABLERO): number {
  return n * n
}

export function coordenadas_casilla(casilla: number, n = TAMANO_TABLERO) {
  return { fila: Math.floor(casilla / n), columna: casilla % n }
}

export function nombre_casilla(casilla: number, n = TAMANO_TABLERO): string {
  const { fila, columna } = coordenadas_casilla(casilla, n)
  return `${String.fromCharCode(97 + columna)}${n - fila}`
}

/** Distancia Manhattan: pasos horizontales más verticales. */
export function distancia_manhattan(a: number, b: number, n = TAMANO_TABLERO): number {
  return Math.abs(Math.floor(a / n) - Math.floor(b / n)) + Math.abs((a % n) - (b % n))
}

export function calcular_distancia_ruta(ruta: number[], n = TAMANO_TABLERO): number {
  let distancia = 0
  for (let i = 0; i < ruta.length - 1; i++) distancia += distancia_manhattan(ruta[i], ruta[i + 1], n)
  return distancia
}

/** Matriz ponderada compartida por los dos algoritmos. */
export function construir_matriz_adyacencia(i: InstanciaTSP): MatrizAdyacencia {
  const vertices = [i.inicio, ...i.destinos]
  const n = vertices.length
  const matriz = Array.from({ length: n }, () => Array<number>(n).fill(0))
  const tamano = obtener_tamano_tablero(i)

  for (let a = 0; a < n; a++) {
    for (let b = a + 1; b < n; b++) {
      matriz[a][b] = matriz[b][a] = distancia_manhattan(vertices[a], vertices[b], tamano)
    }
  }
  return matriz
}

/** Devuelve null cuando la instancia cumple las reglas del problema. */
export function validar_instancia(i: InstanciaTSP): string | null {
  const n = obtener_tamano_tablero(i)
  if (!Number.isInteger(n) || n < MIN_TAMANO_TABLERO || n > MAX_TAMANO_TABLERO) {
    return `El tamaño del tablero debe estar entre ${MIN_TAMANO_TABLERO}×${MIN_TAMANO_TABLERO} y ${MAX_TAMANO_TABLERO}×${MAX_TAMANO_TABLERO}.`
  }

  const total = total_casillas(n)
  if (!Number.isInteger(i.inicio) || i.inicio < 0 || i.inicio >= total) {
    return 'La casilla inicial debe estar dentro del tablero.'
  }

  if (!Array.isArray(i.destinos)) return 'Debes proporcionar una lista de destinos.'

  if (i.destinos.length > MAX_DESTINOS) return `El máximo permitido es ${MAX_DESTINOS} destinos.`

  const vistos = new Set<number>([i.inicio])

  for (const destino of i.destinos) {
    if (!Number.isInteger(destino) || destino < 0 || destino >= total) {
      return 'Todos los destinos deben estar dentro del tablero.'
    }
    
    if (vistos.has(destino)) return 'El inicio y los destinos deben ocupar casillas diferentes.'

    vistos.add(destino)
  }
  return null
}

export function exigir_instancia_valida(i: InstanciaTSP): void {
  const error = validar_instancia(i)
  if (error) throw new RangeError(error)
}

/** Comprueba que la ruta visite cada destino una vez y regrese al inicio. */
export function verificar_resultado(
  instancia: InstanciaTSP,
  resultado: Pick<ResultadoTSP, 'ruta' | 'distancia'>,
): VerificacionTSP {
  const errores: string[] = []
  const error = validar_instancia(instancia)
  
  if (error) return { valida: false, errores: [error], distanciaCalculada: null }

  const { ruta } = resultado
  const n = obtener_tamano_tablero(instancia)
  const total = total_casillas(n)

  if (!Array.isArray(ruta) || ruta.length !== instancia.destinos.length + 2) {
    errores.push('La ruta debe incluir el inicio, todos los destinos y el regreso al inicio.')
  } else {
    if (ruta[0] !== instancia.inicio) errores.push('La ruta no comienza en la casilla inicial.')

    if (ruta[ruta.length - 1] !== instancia.inicio) errores.push('La ruta no regresa a la casilla inicial.')

    const esperados = new Set(instancia.destinos)
    const vistos = new Set<number>()
    for (const casilla of ruta.slice(1, -1)) {
      if (!Number.isInteger(casilla) || casilla < 0 || casilla >= total) {
        errores.push(`La ruta contiene una casilla inválida: ${casilla}.`)
        continue
      }
      if (!esperados.has(casilla)) errores.push(`La ruta incluye una casilla que no es destino: ${nombre_casilla(casilla, n)}.`)
      if (vistos.has(casilla)) errores.push(`La ruta repite la casilla ${nombre_casilla(casilla, n)}.`)
      vistos.add(casilla)
    }
    for (const destino of instancia.destinos) {
      if (!vistos.has(destino)) errores.push(`La ruta no visita el destino ${nombre_casilla(destino, n)}.`)
    }
  }

  const casillasValidas = Array.isArray(ruta) && ruta.every((c) => Number.isInteger(c) && c >= 0 && c < total)
  const distanciaCalculada = casillasValidas ? calcular_distancia_ruta(ruta, n) : null
  if (distanciaCalculada !== null && distanciaCalculada !== resultado.distancia) {
    errores.push(`La distancia informada (${resultado.distancia}) no coincide con la calculada (${distanciaCalculada}).`)
  }
  return { valida: errores.length === 0, errores, distanciaCalculada }
}

export function clave_instancia(i: InstanciaTSP): string {
  return JSON.stringify([obtener_tamano_tablero(i), i.inicio, i.destinos])
}
