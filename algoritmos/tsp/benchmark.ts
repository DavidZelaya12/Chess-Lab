/**
 * Benchmark del Problema 3: Viajante de Comercio.
 *
 * Compara dos algoritmos de Backtracking:
 * 1. Comunidad: Backtracking con Ramificación y Poda mediante MST.
 * 2. Nuestro: Backtracking exhaustivo sin optimizaciones.
 *
 * Uso desde algoritmos/:
 *   npm run benchmark:tsp
 *
 * Las instancias se generan con una semilla fija.
 * Ambos algoritmos reciben exactamente las mismas entradas.
 */

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { resolver_backtracking_comunidad } from './algoritmo_comunidad.ts'
import { resolver_backtracking_exhaustivo } from './viajante_de_comercio.ts'

import {
  nombre_casilla,
  verificar_resultado,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

const TAMANOS = [6, 7, 8, 9, 10]
const CANTIDADES = Array.from({ length: 13 }, (_, i) => i)
const REPETICIONES = 3

const LIMITE_MS = 500
const SEMILLA = 2026

/** Generador pseudoaleatorio determinista (mulberry32). */
function crearAleatorio(semilla: number) {
  let estado = semilla >>> 0

  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const aleatorio = crearAleatorio(SEMILLA)

/** Genera una instancia con casillas diferentes. */
function crearInstancia(n: number, cantidad: number): InstanciaTSP {
  const casillas = Array.from({ length: n * n }, (_, i) => i)

  for (let i = casillas.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1))
    ;[casillas[i], casillas[j]] = [casillas[j], casillas[i]]
  }

  return {
    tamanoTablero: n,
    inicio: casillas[0],
    destinos: casillas.slice(1, cantidad + 1),
  }
}

/** Crea entradas independientes con los mismos datos. */
function copiarInstancia(i: InstanciaTSP): InstanciaTSP {
  return {
    tamanoTablero: i.tamanoTablero,
    inicio: i.inicio,
    destinos: [...i.destinos],
  }
}

/** Indica si el algoritmo terminó y demostró el resultado óptimo. */
function completo(r: ResultadoTSP): boolean {
  return r.completo && !r.pospuesta
}

const marca = (r: ResultadoTSP) =>
  `${r.distancia}${completo(r) ? '' : '*'} (${r.tiempoMs.toFixed(1)} ms)`

const columnas = [
  'tablero',
  'destinos',
  'repeticion',
  'semilla',
  'inicio',
  'casillas_destino',
  'vertices_V',
  'aristas_E',
  'comunidad_distancia',
  'comunidad_ms',
  'comunidad_pasos',
  'comunidad_podas',
  'comunidad_completo',
  'nuestro_distancia',
  'nuestro_ms',
  'nuestro_pasos',
  'nuestro_podas',
  'nuestro_completo',
  'ambos_completos',
  'coinciden',
  'factor_tiempo_comunidad',
]

const filas: string[] = [columnas.join(',')]
let indice = 0

for (const n of TAMANOS) {
  for (const cantidad of CANTIDADES) {
    for (let repeticion = 1; repeticion <= REPETICIONES; repeticion++) {
      // Se genera una sola instancia para los dos algoritmos.
      const instanciaBase = crearInstancia(n, cantidad)

      const instanciaComunidad = copiarInstancia(instanciaBase)
      const instanciaPropia = copiarInstancia(instanciaBase)

      let comunidad: ResultadoTSP
      let nuestro: ResultadoTSP

      // Alternar el orden evita favorecer siempre al mismo algoritmo.
      if (indice++ % 2 === 0) {
        comunidad = resolver_backtracking_comunidad(
          instanciaComunidad,
          { limiteMs: LIMITE_MS },
        )

        nuestro = resolver_backtracking_exhaustivo(
          instanciaPropia,
          { limiteMs: LIMITE_MS },
        )
      } else {
        nuestro = resolver_backtracking_exhaustivo(
          instanciaPropia,
          { limiteMs: LIMITE_MS },
        )

        comunidad = resolver_backtracking_comunidad(
          instanciaComunidad,
          { limiteMs: LIMITE_MS },
        )
      }

      // Verificar que ambos hayan producido recorridos válidos.
      const verificacionComunidad = verificar_resultado(
        instanciaBase,
        comunidad,
      )

      const verificacionPropia = verificar_resultado(
        instanciaBase,
        nuestro,
      )

      if (!verificacionComunidad.valida || !verificacionPropia.valida) {
        throw new Error(
          `Ruta inválida en tablero ${n}×${n}, con ${cantidad} destinos.`,
        )
      }

      const ambosCompletos = completo(comunidad) && completo(nuestro)

      const coinciden =
        ambosCompletos &&
        comunidad.distancia === nuestro.distancia

      // Si ambos demostraron el óptimo, sus distancias deben coincidir.
      if (ambosCompletos && !coinciden) {
        throw new Error(
          `Resultados diferentes en tablero ${n}×${n}, con ${cantidad} destinos.`,
        )
      }

      const vertices = cantidad + 1
      const aristas = (vertices * (vertices - 1)) / 2

      // Un valor superior a 1 significa que la comunidad fue más rápida.
      const factorTiempo =
        nuestro.tiempoMs / Math.max(comunidad.tiempoMs, 0.001)

      const inicio = nombre_casilla(instanciaBase.inicio, n)

      const destinos = instanciaBase.destinos
        .map((c) => nombre_casilla(c, n))
        .join('|')

      filas.push([
        n,
        cantidad,
        repeticion,
        SEMILLA,
        inicio,
        destinos,
        vertices,
        aristas,
        comunidad.distancia,
        comunidad.tiempoMs.toFixed(3),
        comunidad.pasos,
        comunidad.podas ?? 0,
        completo(comunidad),
        nuestro.distancia,
        nuestro.tiempoMs.toFixed(3),
        nuestro.pasos,
        nuestro.podas ?? 0,
        completo(nuestro),
        ambosCompletos,
        ambosCompletos ? coinciden : '',
        factorTiempo.toFixed(2),
      ].join(','))

      console.log(
        `n=${n} D=${cantidad} rep=${repeticion} ` +
        `comunidad=${marca(comunidad)} ` +
        `nuestro=${marca(nuestro)} ` +
        `podas=${comunidad.podas ?? 0}`,
      )
    }
  }
}

// Guardar los resultados en benchmark.csv.
const salida = fileURLToPath(
  new URL('./benchmark.csv', import.meta.url),
)

writeFileSync(salida, filas.join('\n') + '\n')

console.log(`\n${filas.length - 1} instancias guardadas en ${salida}`)
console.log(`Semilla: ${SEMILLA}`)
console.log(`Límite por algoritmo: ${LIMITE_MS} ms`)
console.log('* = alcanzó el límite; no se demostró el óptimo.')
console.log('Factor superior a 1 = comunidad más rápida.')
