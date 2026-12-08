/**
 * =============================================================================
 *  PROBLEMA 3 · BENCHMARK DEL PROBLEMA DEL VIAJANTE DE COMERCIO
 * =============================================================================
 *
 *  Compara el algoritmo de la comunidad (Held-Karp) con nuestro algoritmo
 *  (Ramificación y Poda) usando exactamente las mismas instancias.
 *
 *  Tableros:
 *  - Desde 6×6 hasta 10×10.
 *
 *  Instancias:
 *  - Desde 0 hasta 12 destinos.
 *  - 3 semillas deterministas por tamaño y cantidad de destinos.
 *  - 3 repeticiones por instancia.
 *
 *  LÍMITE DE EJECUCIÓN:
 *  - Cada ejecución tiene un límite de 25 segundos.
 *  - Si un algoritmo alcanza el límite, se registra como POSPUESTA.
 *  - Las repeticiones restantes de ese algoritmo para esa instancia
 *    se omiten.
 *  - El otro algoritmo puede continuar sus propias ejecuciones.
 *
 *  Se valida cada recorrido y se comprueba que ambos algoritmos coincidan
 *  cuando los dos demuestran el óptimo.
 *
 *  Los tiempos se miden dentro de cada algoritmo. El orden de ejecución se
 *  alterna para reducir el sesgo de ejecutar siempre el mismo primero.
 *
 *  IMPORTANTE:
 *  El campo `pasos` no representa exactamente el mismo tipo de operación
 *  en ambos algoritmos. Se registra para documentar su contador interno,
 *  pero no debe compararse como si midiera unidades de trabajo equivalentes.
 *
 *  Las medianas consideran únicamente las ejecuciones que demostraron
 *  el óptimo. Las ejecuciones pospuestas se contabilizan por separado.
 * =============================================================================
 */

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { resolver_held_karp } from './algoritmo_comunidad.ts'
import { resolver_ramificacion_poda } from './viajante_de_comercio.ts'

import {
  MAX_DESTINOS,
  MAX_TAMANO_TABLERO,
  MIN_DESTINOS,
  MIN_TAMANO_TABLERO,
  LIMITE_BENCHMARK_MS,
  nombre_casilla,
  obtener_tamano_tablero,
  verificar_resultado,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

// Tamaños de tablero desde 6×6 hasta 10×10.
const TAMANOS_TABLERO = Array.from(
  { length: MAX_TAMANO_TABLERO - MIN_TAMANO_TABLERO + 1 },
  (_, i) => MIN_TAMANO_TABLERO + i,
)

// Cantidades de destinos desde 0 hasta 12.
const CANTIDADES_DESTINOS = Array.from(
  { length: MAX_DESTINOS - MIN_DESTINOS + 1 },
  (_, i) => MIN_DESTINOS + i,
)

const SEMILLAS = [2026, 2027, 2028]
const REPETICIONES = 3

type NombreAlgoritmo = 'comunidad' | 'propio'

interface Registro {
  tamanoTablero: number
  cantidadDestinos: number
  instancia: string
  semilla: number
  repeticion: number
  algoritmo: NombreAlgoritmo
  resultado: ResultadoTSP
  valida: boolean
  comparacionCompleta: boolean
  coinciden: boolean
}

/** Generador pseudoaleatorio determinista (mulberry32). */
function crearAleatorio(semilla: number): () => number {
  let estado = semilla >>> 0

  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Crea una instancia reproducible con casillas distintas.
 * Para una misma semilla y tamaño de tablero, las cantidades mayores
 * conservan el inicio y los primeros destinos de las cantidades menores.
 */
function crear_instancia(
  cantidad: number,
  semilla: number,
  tamanoTablero: number,
): InstanciaTSP {
  const aleatorio = crearAleatorio(semilla)
  const totalCasillas = tamanoTablero * tamanoTablero

  const casillas = Array.from(
    { length: totalCasillas },
    (_, indice) => indice,
  )

  for (let i = casillas.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1))
    ;[casillas[i], casillas[j]] = [casillas[j], casillas[i]]
  }

  return {
    tamanoTablero,
    inicio: casillas[0],
    destinos: casillas.slice(1, cantidad + 1),
  }
}

/** Calcula la mediana de las mediciones de tiempo. */
function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null

  const ordenados = [...valores].sort((a, b) => a - b)
  return ordenados[Math.floor(ordenados.length / 2)]
}

/** Formatea la mediana para mostrarla en consola. */
function formato_mediana(valor: number | null): string {
  return valor === null ? 'sin óptimos demostrados' : `${valor.toFixed(3)} ms`
}

/** Indica si una ejecución quedó pospuesta. */
function esta_pospuesta(resultado: ResultadoTSP): boolean {
  return resultado.pospuesta === true || !resultado.completo
}

/** Agrega una fila CSV con la información de una ejecución. */
function guardar_registro(
  registro: Registro,
  instancia: InstanciaTSP,
): void {
  const { resultado } = registro
  const tamanoTablero = obtener_tamano_tablero(instancia)

  filas.push(
    [
      registro.tamanoTablero,
      registro.cantidadDestinos,
      registro.instancia,
      registro.semilla,
      registro.repeticion,
      nombre_casilla(instancia.inicio, tamanoTablero),
      instancia.destinos
        .map((casilla) => nombre_casilla(casilla, tamanoTablero))
        .join('|'),
      registro.algoritmo,
      resultado.ruta
        .map((casilla) => nombre_casilla(casilla, tamanoTablero))
        .join('->'),
      resultado.distancia,
      resultado.tiempoMs.toFixed(3),
      resultado.pasos,
      registro.algoritmo === 'propio' ? (resultado.podas ?? 0) : '',
      resultado.completo,
      esta_pospuesta(resultado),
      esta_pospuesta(resultado) ? 'POSPUESTA' : 'COMPLETA',
      registro.valida,
      registro.comparacionCompleta,
      registro.coinciden,
    ].join(','),
  )
}

/** Muestra el resultado de una ejecución con el formato del proyecto. */
function mostrar_resultado(
  algoritmo: NombreAlgoritmo,
  resultado: ResultadoTSP,
): void {
  const nombre = algoritmo === 'comunidad' ? 'comunidad' : 'propio'

  const podas =
    algoritmo === 'propio' ? ` | podas=${resultado.podas ?? 0}` : ''

  const estado = esta_pospuesta(resultado)
    ? 'POSPUESTA'
    : 'óptimo demostrado'

  console.log(
    `  ${nombre.padEnd(9)} | D=${resultado.distancia} | pasos=${resultado.pasos}` +
      `${podas} | ${resultado.tiempoMs.toFixed(3)} ms | ${estado}`,
  )
}

// =============================================================================
// VALIDACIONES INICIALES
// =============================================================================

if (Math.max(...CANTIDADES_DESTINOS) > MAX_DESTINOS) {
  throw new Error(
    `El benchmark requiere un máximo de ${Math.max(...CANTIDADES_DESTINOS)} destinos, ` +
      `pero MAX_DESTINOS está configurado en ${MAX_DESTINOS}.`,
  )
}

if (MAX_DESTINOS >= MIN_TAMANO_TABLERO * MIN_TAMANO_TABLERO) {
  throw new Error('La cantidad máxima de destinos supera las casillas disponibles.')
}

// =============================================================================
// PREPARACIÓN DEL CSV
// =============================================================================

const columnas = [
  'tamano_tablero',
  'cantidad_destinos',
  'instancia',
  'semilla',
  'repeticion',
  'inicio',
  'destinos',
  'algoritmo',
  'ruta',
  'distancia',
  'tiempo_ms',
  'pasos_reportados',
  'podas',
  'completo',
  'pospuesta',
  'estado',
  'valida',
  'comparacion_completa',
  'coinciden',
]

const filas: string[] = [columnas.join(',')]
const registros: Registro[] = []

let comparacionesCompletas = 0
let coincidencias = 0

// =============================================================================
// CALENTAMIENTO
// =============================================================================

// Calentamiento de ambos algoritmos. Estas ejecuciones no se guardan.
const calentamiento = crear_instancia(4, 9999, 8)

resolver_held_karp(calentamiento, {
  limiteMs: LIMITE_BENCHMARK_MS,
})

resolver_ramificacion_poda(calentamiento, {
  limiteMs: LIMITE_BENCHMARK_MS,
})

// =============================================================================
// EJECUCIÓN DEL BENCHMARK
// =============================================================================

for (const tamanoTablero of TAMANOS_TABLERO) {
  for (const cantidad of CANTIDADES_DESTINOS) {
    for (const semilla of SEMILLAS) {
      const instancia = crear_instancia(
        cantidad,
        semilla,
        tamanoTablero,
      )

      const nombreInstancia =
        `tsp_${tamanoTablero}x${tamanoTablero}_${cantidad}_semilla_${semilla}`

      console.log('\n----------------------------------------------')
      console.log(
        `${nombreInstancia} | límite=${LIMITE_BENCHMARK_MS / 1000} segundos`,
      )
      console.log('----------------------------------------------')

      // Si un algoritmo queda pospuesto, no se repite en esta instancia.
      let pospuestaComunidad = false
      let pospuestaPropio = false

      for (
        let repeticion = 1;
        repeticion <= REPETICIONES;
        repeticion++
      ) {
        let comunidad: ResultadoTSP | undefined
        let propio: ResultadoTSP | undefined

        console.log(`\n  Repetición ${repeticion}/${REPETICIONES}`)

        /** Ejecuta Held-Karp si todavía no quedó pospuesto. */
        const ejecutarComunidad = () => {
          if (pospuestaComunidad) {
            console.log(
              '  comunidad | repetición omitida: instancia previamente pospuesta',
            )
            return
          }

          comunidad = resolver_held_karp(instancia, {
            limiteMs: LIMITE_BENCHMARK_MS,
          })

          if (esta_pospuesta(comunidad)) {
            pospuestaComunidad = true
          }
        }

        /** Ejecuta Ramificación y Poda si todavía no quedó pospuesto. */
        const ejecutarPropio = () => {
          if (pospuestaPropio) {
            console.log(
              '  propio    | repetición omitida: instancia previamente pospuesta',
            )
            return
          }

          propio = resolver_ramificacion_poda(instancia, {
            limiteMs: LIMITE_BENCHMARK_MS,
          })

          if (esta_pospuesta(propio)) {
            pospuestaPropio = true
          }
        }

        // Alternar el orden para reducir el efecto de ejecutar siempre primero
        // el mismo algoritmo.
        if (repeticion % 2 === 1) {
          ejecutarComunidad()
          ejecutarPropio()
        } else {
          ejecutarPropio()
          ejecutarComunidad()
        }

        // =============================================================================
        // VALIDACIÓN DE RESULTADOS
        // =============================================================================

        const verificacionComunidad = comunidad
          ? verificar_resultado(instancia, comunidad)
          : undefined

        const verificacionPropio = propio
          ? verificar_resultado(instancia, propio)
          : undefined

        if (verificacionComunidad && !verificacionComunidad.valida) {
          throw new Error(
            `Held-Karp produjo una ruta inválida en ${nombreInstancia}: ` +
              verificacionComunidad.errores.join(' '),
          )
        }

        if (verificacionPropio && !verificacionPropio.valida) {
          throw new Error(
            `Ramificación y Poda produjo una ruta inválida en ${nombreInstancia}: ` +
              verificacionPropio.errores.join(' '),
          )
        }

        // =============================================================================
        // COMPARACIÓN DE RESULTADOS
        // =============================================================================

        
        const comparacionCompleta =
        comunidad !== undefined &&
        propio !== undefined &&
        comunidad.completo &&
        propio.completo

        const coinciden =
        comunidad !== undefined &&
        propio !== undefined &&
        comparacionCompleta &&
        comunidad.distancia === propio.distancia

        if (
        comparacionCompleta &&
        comunidad !== undefined &&
        propio !== undefined
        ) {
        comparacionesCompletas++

        if (!coinciden) {
            throw new Error(
            `Los algoritmos no coinciden en ${nombreInstancia}: ` +
                `Held-Karp=${comunidad.distancia}, Ramificación y Poda=${propio.distancia}.`,
            )
        }

        coincidencias++
        }


        // =============================================================================
        // REGISTRO DE RESULTADOS
        // =============================================================================

        if (comunidad && verificacionComunidad) {
          const registro: Registro = {
            tamanoTablero,
            cantidadDestinos: cantidad,
            instancia: nombreInstancia,
            semilla,
            repeticion,
            algoritmo: 'comunidad',
            resultado: comunidad,
            valida: verificacionComunidad.valida,
            comparacionCompleta,
            coinciden,
          }

          registros.push(registro)
          guardar_registro(registro, instancia)
          mostrar_resultado('comunidad', comunidad)
        }

        if (propio && verificacionPropio) {
          const registro: Registro = {
            tamanoTablero,
            cantidadDestinos: cantidad,
            instancia: nombreInstancia,
            semilla,
            repeticion,
            algoritmo: 'propio',
            resultado: propio,
            valida: verificacionPropio.valida,
            comparacionCompleta,
            coinciden,
          }

          registros.push(registro)
          guardar_registro(registro, instancia)
          mostrar_resultado('propio', propio)
        }

        if (comparacionCompleta) {
          console.log('  Comparación: coinciden')
        } else if (comunidad && propio) {
          console.log(
            '  Comparación: no se pudo demostrar la coincidencia',
          )
        } else {
          console.log(
            '  Comparación: incompleta por ejecuciones omitidas',
          )
        }
      }
    }
  }
}

// =============================================================================
// RESUMEN POR TAMAÑO DE TABLERO Y CANTIDAD DE DESTINOS
// =============================================================================

console.log('\n==============================================')
console.log(' RESUMEN · MEDIANA DE TIEMPOS')
console.log('==============================================')

for (const tamanoTablero of TAMANOS_TABLERO) {
  for (const cantidad of CANTIDADES_DESTINOS) {
    const grupo = registros.filter(
      (r) =>
        r.tamanoTablero === tamanoTablero &&
        r.cantidadDestinos === cantidad,
    )

    const ejecucionesComunidad = grupo.filter(
      (r) => r.algoritmo === 'comunidad',
    )

    const ejecucionesPropio = grupo.filter(
      (r) => r.algoritmo === 'propio',
    )

    // Las medianas solo consideran ejecuciones que demostraron el óptimo.
    const tiemposComunidad = ejecucionesComunidad
      .filter((r) => r.resultado.completo)
      .map((r) => r.resultado.tiempoMs)

    const tiemposPropio = ejecucionesPropio
      .filter((r) => r.resultado.completo)
      .map((r) => r.resultado.tiempoMs)

    const medianaComunidad = mediana(tiemposComunidad)
    const medianaPropio = mediana(tiemposPropio)

    const pospuestasComunidad = ejecucionesComunidad.filter(
      (r) => esta_pospuesta(r.resultado),
    ).length

    const pospuestasPropio = ejecucionesPropio.filter(
      (r) => esta_pospuesta(r.resultado),
    ).length

    let comparacion = 'comparación no disponible'

    if (medianaComunidad !== null && medianaPropio !== null) {
      const masRapido =
        medianaComunidad <= medianaPropio
          ? 'Held-Karp'
          : 'Ramificación y Poda'

      const aceleracion =
        Math.max(medianaComunidad, medianaPropio) /
        Math.max(
          Math.min(medianaComunidad, medianaPropio),
          0.000001,
        )

      comparacion =
        `${masRapido} fue ${aceleracion.toFixed(2)}x más rápido`
    }

    console.log(
      `${tamanoTablero}×${tamanoTablero} | ${cantidad} destinos | ` +
        `Held-Karp=${formato_mediana(medianaComunidad)} | ` +
        `Ramificación y Poda=${formato_mediana(medianaPropio)} | ` +
        `${comparacion} | ` +
        `pospuestas C=${pospuestasComunidad}, P=${pospuestasPropio}`,
    )
  }
}

// =============================================================================
// GUARDAR CSV
// =============================================================================

const salida = fileURLToPath(
  new URL('./benchmark.csv', import.meta.url),
)

writeFileSync(salida, filas.join('\n') + '\n')

// =============================================================================
// RESUMEN FINAL
// =============================================================================

const instanciasProgramadas =
  TAMANOS_TABLERO.length *
  CANTIDADES_DESTINOS.length *
  SEMILLAS.length

const ejecucionesPrevistas =
  instanciasProgramadas * REPETICIONES * 2

const optimosDemostrados = registros.filter(
  (r) => r.resultado.completo,
).length

const ejecucionesPospuestas = registros.filter(
  (r) => esta_pospuesta(r.resultado),
).length

const ejecucionesOmitidas =
  ejecucionesPrevistas - registros.length

console.log('\n==============================================')
console.log(' BENCHMARK FINALIZADO')
console.log('==============================================')
console.log(`Tableros probados: ${TAMANOS_TABLERO.join(', ')}`)
console.log(
  `Destinos probados: ${MIN_DESTINOS} a ${MAX_DESTINOS}`,
)
console.log(`Instancias únicas: ${instanciasProgramadas}`)
console.log(`Repeticiones por instancia: ${REPETICIONES}`)
console.log(`Límite por ejecución: ${LIMITE_BENCHMARK_MS / 1000} segundos`)
console.log(`Ejecuciones previstas: ${ejecucionesPrevistas}`)
console.log(`Ejecuciones registradas: ${registros.length}`)
console.log(`Ejecuciones omitidas: ${ejecucionesOmitidas}`)
console.log(`Ejecuciones pospuestas: ${ejecucionesPospuestas}`)
console.log(
  `Óptimos demostrados: ${optimosDemostrados}/${registros.length}`,
)
console.log(
  `Comparaciones completas: ${comparacionesCompletas}`,
)
console.log(
  `Resultados coincidentes: ${coincidencias}/${comparacionesCompletas} comparaciones`,
)
console.log(`Archivo CSV: ${salida}`)
