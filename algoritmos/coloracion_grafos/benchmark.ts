/**
 * Benchmark de coloración de grafos: corre DSATUR (comunidad), DSATUR-BA
 * (nuestro, con clique inicial) y la variante de las n reinas, y guarda los
 * resultados en `benchmark.csv`.
 *
 * Instancias: grafos de reinas n = 5..10 y grafos aleatorios G(V, p) con varias
 * semillas. La variante de las n reinas necesita un tablero, así que solo corre
 * en los grafos de reinas.
 *
 * Comparación justa: en cada corrida, DSATUR-BA y la variante reciben el mismo
 * presupuesto L.
 *
 * Comprobaciones: toda coloración pasa por el validador, y ningún algoritmo
 * puede usar menos colores que un óptimo demostrado para todo el grafo.
 *
 * Uso (Node 22.18+ ejecuta TypeScript directamente), desde la raíz del repo:
 *   node algoritmos/coloracion_grafos/benchmark.ts
 *   node algoritmos/coloracion_grafos/benchmark.ts --L=1000,20000,100000
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { resolver_dsatur } from './algoritmo_comunidad.ts'
import { resolver_dsatur_ba, resolver_reinas_ba, type ResultadoBA } from './coloracion_grafos.ts'
import {
  construir_grafo_aleatorio,
  construir_grafo_reinas,
  verificar_coloracion,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

const TAMANOS_REINAS = [5, 6, 7, 8, 9, 10]
const VERTICES = [30, 50, 70]
const PROBABILIDADES = [0.3, 0.5, 0.7]
const SEMILLAS = [1, 2, 3, 4, 5]
const L_POR_DEFECTO = '20000'

const { values } = parseArgs({ options: { L: { type: 'string', default: L_POR_DEFECTO } } })
const presupuestos = values.L.split(',').map(Number)
if (presupuestos.some((L) => !Number.isInteger(L) || L < 0)) {
  throw new Error(`--L debe ser una lista de enteros ≥ 0, p. ej. --L=1000,20000 (recibido: ${values.L})`)
}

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
  'L',
  'algoritmo',
  'colores',
  'tiempo_ms',
  'nodos',
  'cota_inferior',
  'optimo_probado',
  'demostracion',
  'alcance',
]
const filas: string[] = [columnas.join(',')]

/**
 * Agrega una fila al CSV, validando antes la coloración.
 * `ba` falta en DSATUR original: no calcula cota ni demuestra nada.
 */
function registrar(
  instancia: Instancia,
  algoritmo: string,
  L: number | '',
  resultado: ResultadoColoracion,
  ba?: ResultadoBA,
): void {
  if (!verificar_coloracion(instancia.grafo, resultado.colores).valida) {
    throw new Error(`Coloración inválida: ${algoritmo} en ${instancia.nombre}`)
  }
  // "Óptimo probado" significa óptimo de TODO el grafo: agotar la búsqueda con
  // las reinas fijas no basta.
  const probado = ba !== undefined && ba.demostracion !== 'no_demostrado' && ba.alcance === 'global'
  filas.push(
    [
      instancia.familia,
      instancia.nombre,
      instancia.n,
      instancia.p,
      instancia.semilla,
      instancia.grafo.vecinos.length,
      instancia.grafo.aristas,
      L,
      algoritmo,
      resultado.numColores,
      resultado.tiempoMs.toFixed(3),
      resultado.pasos,
      ba ? ba.cotaInferior : '',
      probado,
      ba ? ba.demostracion : 'no_demostrado',
      ba ? ba.alcance : '',
    ].join(','),
  )
  const detalle = ba ? ` ${ba.demostracion}${ba.alcance === 'reinas_fijas' ? ' (reinas fijas)' : ''}` : ''
  console.log(
    `${instancia.nombre.padEnd(14)} ${algoritmo.padEnd(10)} L=${String(L).padEnd(7)} ` +
      `colores=${resultado.numColores} nodos=${resultado.pasos} ` +
      `${resultado.tiempoMs.toFixed(1)} ms${detalle}`,
  )
}

/** Ningún algoritmo puede mejorar un óptimo demostrado: si pasa, hay un error. */
function comprobar_coherencia(instancia: Instancia, resultados: (ResultadoColoracion | ResultadoBA)[]) {
  const minimo = Math.min(...resultados.map((r) => r.numColores))
  for (const r of resultados) {
    if ('demostracion' in r && r.demostracion !== 'no_demostrado' && r.alcance === 'global') {
      if (r.numColores !== minimo) {
        throw new Error(`Óptimo contradicho en ${instancia.nombre}: ${r.numColores} y ${minimo}`)
      }
    }
  }
}

// Calentamiento: las primeras llamadas incluyen la compilación de Node y
// saldrían injustamente lentas en la primera instancia.
for (let i = 0; i < 20; i++) {
  resolver_reinas_ba(construir_grafo_reinas(6), { limiteNodos: 1000 })
}

for (const instancia of instancias) {
  const dsatur = resolver_dsatur(instancia.grafo)
  registrar(instancia, 'dsatur', '', dsatur)
  const resultados: (ResultadoColoracion | ResultadoBA)[] = [dsatur]

  for (const L of presupuestos) {
    const ba = resolver_dsatur_ba(instancia.grafo, { limiteNodos: L })
    registrar(instancia, 'dsatur_ba', L, ba, ba)
    resultados.push(ba)

    if (instancia.familia === 'reinas') {
      const variante = resolver_reinas_ba(instancia.grafo, { limiteNodos: L })
      registrar(instancia, 'n_reinas', L, variante, variante)
      resultados.push(variante)
    }
  }
  comprobar_coherencia(instancia, resultados)
}

const salida = fileURLToPath(new URL('./benchmark.csv', import.meta.url))
writeFileSync(salida, filas.join('\n') + '\n')
console.log(`\n${filas.length - 1} filas guardadas en ${salida}`)
