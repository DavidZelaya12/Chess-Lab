/**
 * Benchmark de coloración de grafos: corre DSATUR (comunidad) y la coloración
 * por grupos (nuestro) sobre las mismas instancias y guarda los resultados en
 * `benchmark.csv`.
 *
 * Instancias: grafos de reinas n = 5..10 y grafos aleatorios G(V, p) con varias
 * semillas.
 *
 * Cota inferior: tamaño de una clique golosa. Si un algoritmo usa justo esos
 * colores, su resultado queda demostrado como óptimo.
 *
 * Comprobaciones: toda coloración pasa por el validador y ninguna puede usar
 * menos colores que la cota inferior.
 *
 * Uso (Node 22.18+ ejecuta TypeScript directamente), desde la raíz del repo:
 *   node algoritmos/coloracion_grafos/benchmark.ts
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolver_dsatur } from './algoritmo_comunidad.ts'
import { resolver_por_grupos } from './coloracion_grafos.ts'
import {
  clique_golosa,
  construir_grafo_aleatorio,
  construir_grafo_reinas,
  verificar_coloracion,
  type Grafo,
} from './grafo.ts'

const TAMANOS_REINAS = [5, 6, 7, 8, 9, 10]
const VERTICES = [30, 50, 70]
const PROBABILIDADES = [0.3, 0.5, 0.7]
const SEMILLAS = [1, 2, 3, 4, 5]
const ALGORITMOS = { dsatur: resolver_dsatur, por_grupos: resolver_por_grupos }

interface Instancia {
  familia: 'reinas' | 'aleatorio'
  nombre: string
  n: number | ''
  p: number | ''
  semilla: number | ''
  grafo: Grafo
}

const instancias: Instancia[] = [
  ...TAMANOS_REINAS.map(
    (n): Instancia => ({
      familia: 'reinas',
      nombre: `reinas_${n}x${n}`,
      n,
      p: '',
      semilla: '',
      grafo: construir_grafo_reinas(n),
    }),
  ),
  ...VERTICES.flatMap((V) =>
    PROBABILIDADES.flatMap((p) =>
      SEMILLAS.map(
        (semilla): Instancia => ({
          familia: 'aleatorio',
          nombre: `G(${V};${p})#${semilla}`,
          n: '',
          p,
          semilla,
          grafo: construir_grafo_aleatorio(V, p, semilla),
        }),
      ),
    ),
  ),
]

const columnas = [
  'familia',
  'instancia',
  'n',
  'p',
  'semilla',
  'vertices_V',
  'aristas_E',
  'algoritmo',
  'colores',
  'cota_inferior',
  'tiempo_ms',
  'optimo_probado',
]
const filas: string[] = [columnas.join(',')]

// Calentamiento: las primeras llamadas incluyen la compilación de Node y
// saldrían injustamente lentas en la primera instancia.
for (let i = 0; i < 20; i++) {
  for (const resolver of Object.values(ALGORITMOS)) resolver(construir_grafo_reinas(6))
}

for (const instancia of instancias) {
  const cota = clique_golosa(instancia.grafo).length
  for (const [algoritmo, resolver] of Object.entries(ALGORITMOS)) {
    const resultado = resolver(instancia.grafo)
    if (!verificar_coloracion(instancia.grafo, resultado.colores).valida) {
      throw new Error(`Coloración inválida: ${algoritmo} en ${instancia.nombre}`)
    }
    if (resultado.numColores < cota) {
      throw new Error(`Menos colores que la cota: ${algoritmo} en ${instancia.nombre}`)
    }
    const probado = resultado.numColores === cota
    filas.push(
      [
        instancia.familia,
        instancia.nombre,
        instancia.n,
        instancia.p,
        instancia.semilla,
        instancia.grafo.vecinos.length,
        instancia.grafo.aristas,
        algoritmo,
        resultado.numColores,
        cota,
        resultado.tiempoMs.toFixed(3),
        probado,
      ].join(','),
    )
    console.log(
      `${instancia.nombre.padEnd(14)} ${algoritmo.padEnd(10)} colores=${resultado.numColores} ` +
        `cota=${cota} ${resultado.tiempoMs.toFixed(1)} ms${probado ? ' óptimo' : ''}`,
    )
  }
}

const salida = fileURLToPath(new URL('./benchmark.csv', import.meta.url))
writeFileSync(salida, filas.join('\n') + '\n')
console.log(`\n${filas.length - 1} filas guardadas en ${salida}`)
