/**
 * Benchmark del problema 1: corre el algoritmo de la comunidad (MCQ de Tomita
 * y Seki) y nuestro algoritmo sobre tableros y sets de distintos tamaños y
 * guarda tiempos y pasos en `benchmark.csv`.
 *
 * Comprobaciones: las dos soluciones pasan por `verificar`, y si los dos
 * algoritmos terminan, deben colocar el mismo número de piezas.
 *
 * Uso (Node 22.18+ ejecuta TypeScript directamente), desde la raíz del repo:
 *   node algoritmos/conjunto_independiente/benchmark.ts
 *
 * Los sets salen de un generador con semilla fija, así que dos ejecuciones
 * producen las mismas instancias.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  construir_grafo,
  resolver_exacto,
  verificar,
  type Resultado,
  type TipoPieza,
} from './conjunto_independiente.ts'
import { resolver_comunidad } from './algoritmo_comunidad.ts'

const TAMANOS = [4, 6, 8, 10]
const CANTIDADES = [6, 10, 13, 16]
const REPETICIONES = 5
const LIMITE_MS = 10_000
const SEMILLA = 2026

const TIPOS: TipoPieza[] = ['reina', 'torre', 'alfil', 'caballo', 'rey']
const LETRA: Record<TipoPieza, string> = { reina: 'D', torre: 'T', alfil: 'A', caballo: 'C', rey: 'R' }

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

/** Set aleatorio, agrupado por tipo como lo arma la app. */
function setAleatorio(cantidad: number): TipoPieza[] {
  const piezas = Array.from({ length: cantidad }, () => TIPOS[Math.floor(aleatorio() * TIPOS.length)])
  return TIPOS.flatMap((t) => piezas.filter((p) => p === t))
}

function describirSet(piezas: TipoPieza[]): string {
  return TIPOS.filter((t) => piezas.includes(t))
    .map((t) => `${LETRA[t]}${piezas.filter((p) => p === t).length}`)
    .join(' ')
}

const columnas = [
  'n',
  'piezas',
  'set',
  'nodos_V',
  'aristas_E',
  'construccion_ms',
  'comunidad_colocadas',
  'comunidad_ms',
  'comunidad_pasos',
  'comunidad_completo',
  'nuestro_colocadas',
  'nuestro_ms',
  'nuestro_pasos',
  'nuestro_completo',
  'aceleracion',
]
const filas: string[] = [columnas.join(',')]
const ms = (valor: number) => valor.toFixed(3)
const marca = (r: Resultado) => `${r.colocadas.length}${r.completo ? '' : '*'} (${r.tiempoMs.toFixed(1)} ms)`

for (const n of TAMANOS) {
  for (const cantidad of CANTIDADES) {
    for (let r = 0; r < REPETICIONES; r++) {
      const piezas = setAleatorio(cantidad)

      const t0 = performance.now()
      const grafo = construir_grafo(n, piezas)
      const construccion = performance.now() - t0

      const comunidad = resolver_comunidad(grafo, { limiteMs: LIMITE_MS })
      const nuestro = resolver_exacto(grafo, { limiteMs: LIMITE_MS })

      for (const res of [comunidad, nuestro]) {
        if (!verificar(res.colocadas, n).valida) {
          throw new Error(`Solución inválida en n=${n}, set=${describirSet(piezas)}`)
        }
      }
      if (
        comunidad.completo &&
        nuestro.completo &&
        comunidad.colocadas.length !== nuestro.colocadas.length
      ) {
        throw new Error(`Los algoritmos no coinciden en n=${n}, set=${describirSet(piezas)}`)
      }

      // Cuántas veces más rápido es nuestro algoritmo (< 1: el de la comunidad gana).
      const aceleracion = comunidad.tiempoMs / Math.max(nuestro.tiempoMs, 0.001)
      filas.push(
        [
          n,
          cantidad,
          describirSet(piezas),
          grafo.nodos.length,
          grafo.aristas,
          ms(construccion),
          comunidad.colocadas.length,
          ms(comunidad.tiempoMs),
          comunidad.pasos,
          comunidad.completo,
          nuestro.colocadas.length,
          ms(nuestro.tiempoMs),
          nuestro.pasos,
          nuestro.completo,
          aceleracion.toFixed(2),
        ].join(','),
      )
      console.log(`n=${n} P=${cantidad} comunidad=${marca(comunidad)} nuestro=${marca(nuestro)}`)
    }
  }
}

const salida = fileURLToPath(new URL('./benchmark.csv', import.meta.url))
writeFileSync(salida, filas.join('\n') + '\n')
console.log(`\n${filas.length - 1} corridas guardadas en ${salida}`)
console.log('* = llegó al límite de tiempo; su resultado puede no ser óptimo.')
