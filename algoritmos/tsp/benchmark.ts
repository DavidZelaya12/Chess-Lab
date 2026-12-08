/**
 * Benchmark del problema 3: compara Held-Karp y nuestro algoritmo de
 * Ramificación y Poda sobre las mismas instancias del TSP.
 * Guarda tiempos, pasos, podas y distancias en `benchmark.csv`.
 *
 * Las instancias se generan con una semilla fija para que sean reproducibles.
 * Cada fila del CSV contiene los resultados de ambos algoritmos.
 *
 * Uso desde la carpeta `algoritmos`:
 *   npm run benchmark:tsp
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolver_held_karp } from './algoritmo_comunidad.ts'
import { resolver_ramificacion_poda } from './viajante_de_comercio.ts'
import {
  LIMITE_BENCHMARK_MS,
  nombre_casilla,
  verificar_resultado,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

const TAMANOS = [6, 7, 8, 9, 10]
const CANTIDADES = Array.from({ length: 13 }, (_, i) => i)
const REPETICIONES = 3
const LIMITE_MS = LIMITE_BENCHMARK_MS
const SEMILLA = 2026

/** Generador pseudoaleatorio mulberry32 (determinista). */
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

/** Crea una instancia con casillas diferentes. */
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

const completo = (r: ResultadoTSP) => r.completo && !r.pospuesta
const ms = (valor: number) => valor.toFixed(3)
const marca = (r: ResultadoTSP) =>
  `${r.distancia}${completo(r) ? '' : '*'} (${r.tiempoMs.toFixed(1)} ms)`

const columnas = [
  'n', 'destinos', 'repeticion', 'inicio', 'casillas_destino', 'nodos_V', 'aristas_E',
  'comunidad_distancia', 'comunidad_ms', 'comunidad_pasos', 'comunidad_completo',
  'nuestro_distancia', 'nuestro_ms', 'nuestro_pasos', 'nuestro_podas', 'nuestro_completo',
  'ambos_completos', 'coinciden', 'aceleracion',
]
const filas: string[] = [columnas.join(',')]
let indice = 0

for (const n of TAMANOS) {
  for (const cantidad of CANTIDADES) {
    for (let repeticion = 1; repeticion <= REPETICIONES; repeticion++) {
      const instancia = crearInstancia(n, cantidad)
      let comunidad: ResultadoTSP
      let nuestro: ResultadoTSP

      // Alterna el orden para no favorecer siempre al mismo algoritmo.
      if (indice++ % 2 === 0) {
        comunidad = resolver_held_karp(instancia, { limiteMs: LIMITE_MS })
        nuestro = resolver_ramificacion_poda(instancia, { limiteMs: LIMITE_MS })
      } else {
        nuestro = resolver_ramificacion_poda(instancia, { limiteMs: LIMITE_MS })
        comunidad = resolver_held_karp(instancia, { limiteMs: LIMITE_MS })
      }

      if (!verificar_resultado(instancia, comunidad).valida ||
          !verificar_resultado(instancia, nuestro).valida) {
        throw new Error(`Ruta inválida en tablero ${n}×${n} con ${cantidad} destinos.`)
      }

      const ambosCompletos = completo(comunidad) && completo(nuestro)
      const coinciden = ambosCompletos && comunidad.distancia === nuestro.distancia
      if (ambosCompletos && !coinciden) {
        throw new Error(`Los algoritmos no coinciden en n=${n}, destinos=${cantidad}.`)
      }

      const vertices = cantidad + 1
      const aristas = (vertices * (vertices - 1)) / 2
      const aceleracion = comunidad.tiempoMs / Math.max(nuestro.tiempoMs, 0.001)
      const inicio = nombre_casilla(instancia.inicio, n)
      const destinos = instancia.destinos.map((c) => nombre_casilla(c, n)).join('|')

      filas.push([
        n, cantidad, repeticion, inicio, destinos, vertices, aristas,
        comunidad.distancia, ms(comunidad.tiempoMs), comunidad.pasos, completo(comunidad),
        nuestro.distancia, ms(nuestro.tiempoMs), nuestro.pasos, nuestro.podas ?? 0,
        completo(nuestro), ambosCompletos, ambosCompletos ? coinciden : '', aceleracion.toFixed(2),
      ].join(','))

      console.log(
        `n=${n} D=${cantidad} rep=${repeticion} comunidad=${marca(comunidad)} ` +
        `nuestro=${marca(nuestro)} podas=${nuestro.podas ?? 0}`,
      )
    }
  }
}

const salida = fileURLToPath(new URL('./benchmark.csv', import.meta.url))
writeFileSync(salida, filas.join('\n') + '\n')
console.log(`\n${filas.length - 1} corridas guardadas en ${salida}`)
console.log('* = llegó al límite de tiempo; su resultado puede no ser óptimo.')
