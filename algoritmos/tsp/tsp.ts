/**
 * =============================================================================
 *  PROBLEMA 3 · Problema del Viajante de Comercio (TSP)
 * =============================================================================
 *
 *  Aplicación: recorrido de recolección sobre un tablero de ajedrez variable,
 *  desde 6×6 hasta 10×10.
 *
 *  Una casilla es el punto de partida y otras casillas son destinos que deben
 *  visitarse exactamente una vez. Al final se regresa al punto de partida.
 *
 *  Importante: NO se simulan movimientos de piezas. La distancia entre dos
 *  casillas se mide con distancia Manhattan: pasos horizontales + verticales.
 *
 *  Numeración: casilla = fila * tamanoTablero + columna; la fila 0 está arriba.
 *  Por ejemplo, en un tablero 8×8: 0 = a8 y 63 = h1.
 * =============================================================================
 */

export const TAMANO_TABLERO = 8
export const TOTAL_CASILLAS = TAMANO_TABLERO * TAMANO_TABLERO

/** Tamaños de tablero permitidos. */
export const MIN_TAMANO_TABLERO = 6
export const MAX_TAMANO_TABLERO = 10

/** Cantidad mínima y máxima de destinos permitidos. */
export const MIN_DESTINOS = 0
export const MAX_DESTINOS = 12

/** Tiempo máximo permitido para cada ejecución de un algoritmo: 25 segundos. */
export const LIMITE_EJECUCION_MS = 25_000

/** Alias conservado para mantener la compatibilidad con benchmark.ts. */
export const LIMITE_BENCHMARK_MS = LIMITE_EJECUCION_MS

export interface InstanciaTSP {
  /** Tamaño del tablero. Si no se especifica, se utiliza 8×8. */
  tamanoTablero?: number

  /** Casilla desde la que comienza y termina el recorrido. */
  inicio: number

  /** Casillas que deben visitarse, sin incluir el inicio. */
  destinos: number[]
}

export interface ResultadoTSP {
  /** Ruta cerrada: inicio, destinos en orden, inicio. */
  ruta: number[]

  /** Suma de las distancias Manhattan de todos los tramos. */
  distancia: number

  tiempoMs: number

  /** Cantidad de estados, ramas o candidatos evaluados. */
  pasos: number

  /** Cantidad de ramas descartadas mediante poda, si aplica. */
  podas?: number

  /** false si se detuvo antes de demostrar el óptimo. */
  completo: boolean

  /** true si la ejecución superó el límite de tiempo del benchmark. */
  pospuesta?: boolean
}

export interface VerificacionTSP {
  valida: boolean
  errores: string[]
  distanciaCalculada: number | null
}

/** Devuelve el tamaño del tablero de una instancia. */
export function obtener_tamano_tablero(instancia: InstanciaTSP): number {
  return instancia.tamanoTablero ?? TAMANO_TABLERO
}

/** Devuelve la cantidad de casillas según el tamaño del tablero. */
export function total_casillas(
  tamanoTablero: number = TAMANO_TABLERO,
): number {
  return tamanoTablero * tamanoTablero
}

/** Devuelve fila y columna de una casilla numerada. */
export function coordenadas_casilla(
  casilla: number,
  tamanoTablero: number = TAMANO_TABLERO,
): { fila: number; columna: number } {
  return {
    fila: Math.floor(casilla / tamanoTablero),
    columna: casilla % tamanoTablero,
  }
}

/**
 * Nombre algebraico de una casilla.
 * En un tablero 8×8: 0 = a8, 7 = h8, 56 = a1 y 63 = h1.
 */
export function nombre_casilla(
  casilla: number,
  tamanoTablero: number = TAMANO_TABLERO,
): string {
  const { fila, columna } = coordenadas_casilla(
    casilla,
    tamanoTablero,
  )

  return `${String.fromCharCode(97 + columna)}${tamanoTablero - fila}`
}

/**
 * Distancia Manhattan entre dos casillas del tablero.
 * Se cuentan los pasos horizontales y verticales, sin diagonales.
 */
export function distancia_manhattan(
  a: number,
  b: number,
  tamanoTablero: number = TAMANO_TABLERO,
): number {
  const filaA = Math.floor(a / tamanoTablero)
  const columnaA = a % tamanoTablero

  const filaB = Math.floor(b / tamanoTablero)
  const columnaB = b % tamanoTablero

  return Math.abs(filaA - filaB) + Math.abs(columnaA - columnaB)
}

/** Suma las distancias entre casillas consecutivas de una ruta. */
export function calcular_distancia_ruta(
  ruta: number[],
  tamanoTablero: number = TAMANO_TABLERO,
): number {
  let distancia = 0

  for (let i = 0; i < ruta.length - 1; i++) {
    distancia += distancia_manhattan(
      ruta[i],
      ruta[i + 1],
      tamanoTablero,
    )
  }

  return distancia
}

/**
 * Devuelve null si la instancia es válida; de lo contrario, explica el error.
 */
export function validar_instancia(instancia: InstanciaTSP): string | null {
  const tamanoTablero = obtener_tamano_tablero(instancia)

  if (
    !Number.isInteger(tamanoTablero) ||
    tamanoTablero < MIN_TAMANO_TABLERO ||
    tamanoTablero > MAX_TAMANO_TABLERO
  ) {
    return (
      `El tamaño del tablero debe estar entre ` +
      `${MIN_TAMANO_TABLERO}×${MIN_TAMANO_TABLERO} y ` +
      `${MAX_TAMANO_TABLERO}×${MAX_TAMANO_TABLERO}.`
    )
  }

  const totalCasillas = total_casillas(tamanoTablero)

  if (
    !Number.isInteger(instancia.inicio) ||
    instancia.inicio < 0 ||
    instancia.inicio >= totalCasillas
  ) {
    return 'La casilla inicial debe estar dentro del tablero.'
  }

  if (!Array.isArray(instancia.destinos)) {
    return 'Debes proporcionar una lista de destinos.'
  }

  if (instancia.destinos.length < MIN_DESTINOS) {
    return `Debes seleccionar al menos ${MIN_DESTINOS} destinos.`
  }

  if (instancia.destinos.length > MAX_DESTINOS) {
    return `El máximo permitido es ${MAX_DESTINOS} destinos.`
  }

  const vistos = new Set<number>([instancia.inicio])

  for (const destino of instancia.destinos) {
    if (
      !Number.isInteger(destino) ||
      destino < 0 ||
      destino >= totalCasillas
    ) {
      return 'Todos los destinos deben estar dentro del tablero.'
    }

    if (vistos.has(destino)) {
      return 'El inicio y los destinos deben ocupar casillas diferentes.'
    }

    vistos.add(destino)
  }

  return null
}

/** Lanza un error descriptivo si la instancia no cumple las reglas. */
export function exigir_instancia_valida(instancia: InstanciaTSP): void {
  const error = validar_instancia(instancia)

  if (error) throw new RangeError(error)
}

/**
 * Comprueba que la ruta visite cada destino una sola vez y vuelva al inicio.
 * También verifica que la distancia informada coincida con la ruta.
 */
export function verificar_resultado(
  instancia: InstanciaTSP,
  resultado: Pick<ResultadoTSP, 'ruta' | 'distancia'>,
): VerificacionTSP {
  const errores: string[] = []

  const errorInstancia = validar_instancia(instancia)

  if (errorInstancia) {
    return {
      valida: false,
      errores: [errorInstancia],
      distanciaCalculada: null,
    }
  }

  const { ruta } = resultado
  const tamanoTablero = obtener_tamano_tablero(instancia)
  const totalCasillas = total_casillas(tamanoTablero)

  if (!Array.isArray(ruta) || ruta.length !== instancia.destinos.length + 2) {
    errores.push(
      'La ruta debe incluir el inicio, todos los destinos y el regreso al inicio.',
    )
  } else {
    if (ruta[0] !== instancia.inicio) {
      errores.push('La ruta no comienza en la casilla inicial.')
    }

    if (ruta[ruta.length - 1] !== instancia.inicio) {
      errores.push('La ruta no regresa a la casilla inicial.')
    }

    const visitados = ruta.slice(1, -1)
    const esperados = new Set(instancia.destinos)
    const vistos = new Set<number>()

    for (const casilla of visitados) {
      if (
        !Number.isInteger(casilla) ||
        casilla < 0 ||
        casilla >= totalCasillas
      ) {
        errores.push(`La ruta contiene una casilla inválida: ${casilla}.`)
        continue
      }

      if (!esperados.has(casilla)) {
        errores.push(
          `La ruta incluye una casilla que no es destino: ${nombre_casilla(casilla, tamanoTablero)}.`,
        )
      }

      if (vistos.has(casilla)) {
        errores.push(
          `La ruta repite la casilla ${nombre_casilla(casilla, tamanoTablero)}.`,
        )
      }

      vistos.add(casilla)
    }

    for (const destino of instancia.destinos) {
      if (!vistos.has(destino)) {
        errores.push(
          `La ruta no visita el destino ${nombre_casilla(destino, tamanoTablero)}.`,
        )
      }
    }
  }

  const casillasValidas =
    Array.isArray(ruta) &&
    ruta.every(
      (casilla) =>
        Number.isInteger(casilla) &&
        casilla >= 0 &&
        casilla < totalCasillas,
    )

  const distanciaCalculada = casillasValidas
    ? calcular_distancia_ruta(ruta, tamanoTablero)
    : null

  if (
    distanciaCalculada !== null &&
    distanciaCalculada !== resultado.distancia
  ) {
    errores.push(
      `La distancia informada (${resultado.distancia}) no coincide con la calculada (${distanciaCalculada}).`,
    )
  }

  return {
    valida: errores.length === 0,
    errores,
    distanciaCalculada,
  }
}

/** Identifica una instancia incluyendo el tamaño del tablero. */
export function clave_instancia(instancia: InstanciaTSP): string {
  return JSON.stringify([
    obtener_tamano_tablero(instancia),
    instancia.inicio,
    instancia.destinos,
  ])
}
