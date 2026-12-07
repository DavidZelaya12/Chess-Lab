/**
 * =============================================================================
 *  PROBLEMA 3 · Problema del Viajante de Comercio (TSP)
 * =============================================================================
 *
 *  Aplicación: recorrido de recolección sobre un tablero de ajedrez de 8×8.
 *  Una casilla es el punto de partida y otras casillas son destinos que deben
 *  visitarse exactamente una vez. Al final se regresa al punto de partida.
 *
 *  Importante: NO se simulan movimientos de piezas. La distancia entre dos
 *  casillas se mide con distancia Manhattan: pasos horizontales + verticales.
 *
 *  Numeración: casilla = fila * 8 + columna; la fila 0 está arriba.
 *  Por tanto, 0 = a8 y 63 = h1.
 * =============================================================================
 */

export const TAMANO_TABLERO = 8
export const TOTAL_CASILLAS = TAMANO_TABLERO * TAMANO_TABLERO

/** Máximo de destinos para mantener manejable la búsqueda exhaustiva. */
export const MAX_DESTINOS = 10

export interface InstanciaTSP {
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
}

export interface VerificacionTSP {
  valida: boolean
  errores: string[]
  distanciaCalculada: number | null
}

/** Devuelve fila y columna de una casilla numerada. */
export function coordenadas_casilla(
  casilla: number,
): { fila: number; columna: number } {
  return {
    fila: Math.floor(casilla / TAMANO_TABLERO),
    columna: casilla % TAMANO_TABLERO,
  }
}

/** Nombre algebraico: 0 = a8, 7 = h8, 56 = a1 y 63 = h1. */
export function nombre_casilla(casilla: number): string {
  const { fila, columna } = coordenadas_casilla(casilla)

  return `${String.fromCharCode(97 + columna)}${TAMANO_TABLERO - fila}`
}

/**
 * Distancia Manhattan entre dos casillas del tablero.
 * Se cuentan los pasos horizontales y verticales, sin diagonales.
 */
export function distancia_manhattan(a: number, b: number): number {
  const filaA = Math.floor(a / TAMANO_TABLERO)
  const columnaA = a % TAMANO_TABLERO

  const filaB = Math.floor(b / TAMANO_TABLERO)
  const columnaB = b % TAMANO_TABLERO

  return Math.abs(filaA - filaB) + Math.abs(columnaA - columnaB)
}

/** Suma las distancias entre casillas consecutivas de una ruta. */
export function calcular_distancia_ruta(ruta: number[]): number {
  let distancia = 0

  for (let i = 0; i < ruta.length - 1; i++) {
    distancia += distancia_manhattan(ruta[i], ruta[i + 1])
  }

  return distancia
}

/**
 * Devuelve null si la instancia es válida; de lo contrario, explica el error.
 */
export function validar_instancia(instancia: InstanciaTSP): string | null {
  if (
    !Number.isInteger(instancia.inicio) ||
    instancia.inicio < 0 ||
    instancia.inicio >= TOTAL_CASILLAS
  ) {
    return 'La casilla inicial debe estar dentro del tablero.'
  }

  if (!Array.isArray(instancia.destinos) || instancia.destinos.length === 0) {
    return 'Debes seleccionar al menos un destino.'
  }

  if (instancia.destinos.length > MAX_DESTINOS) {
    return `El máximo permitido es ${MAX_DESTINOS} destinos.`
  }

  const vistos = new Set<number>([instancia.inicio])

  for (const destino of instancia.destinos) {
    if (
      !Number.isInteger(destino) ||
      destino < 0 ||
      destino >= TOTAL_CASILLAS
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
        casilla >= TOTAL_CASILLAS
      ) {
        errores.push(`La ruta contiene una casilla inválida: ${casilla}.`)
        continue
      }

      if (!esperados.has(casilla)) {
        errores.push(
          `La ruta incluye una casilla que no es destino: ${nombre_casilla(casilla)}.`,
        )
      }

      if (vistos.has(casilla)) {
        errores.push(`La ruta repite la casilla ${nombre_casilla(casilla)}.`)
      }

      vistos.add(casilla)
    }

    for (const destino of instancia.destinos) {
      if (!vistos.has(destino)) {
        errores.push(
          `La ruta no visita el destino ${nombre_casilla(destino)}.`,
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
        casilla < TOTAL_CASILLAS,
    )

  const distanciaCalculada = casillasValidas
    ? calcular_distancia_ruta(ruta)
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

/** Identifica una instancia para asociar correctamente sus resultados en la UI. */
export function clave_instancia(instancia: InstanciaTSP): string {
  return JSON.stringify([instancia.inicio, instancia.destinos])
}
