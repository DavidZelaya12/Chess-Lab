/**
 * Genera los sets que ofrece el botón “Set aleatorio” del problema 1.
 *
 * Solo se guardan sets “prudentes”: los dos algoritmos (comunidad y nuestro)
 * terminan en menos de PRESUPUESTO_MS cada uno en Node. En el navegador pueden
 * tardar algo más, pero quedan muy lejos del límite de 30 s de la app.
 *
 * Uso, desde Chess_Lab/:
 *   node scripts/generar-sets-aleatorios.ts
 *
 * Escribe src/data/randomSets.ts. Usa una semilla fija, así que el resultado
 * es reproducible.
 */
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import {
  construir_grafo,
  resolver_exacto,
  type TipoPieza,
} from '../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import { resolver_comunidad } from '../../algoritmos/conjunto_independiente/algoritmo_comunidad.ts'

const TAMANOS = [4, 5, 6, 7, 8, 9, 10]
const POR_TAMANO = 40
const MIN_PIEZAS = 10
const MAX_PIEZAS = 16
const MAX_POR_TIPO = 10
const PRESUPUESTO_MS = 2000
const SEMILLA = 2026

/** Mismo orden que la app: reina, torre, alfil, caballo, rey. */
const TIPOS: TipoPieza[] = ['reina', 'torre', 'alfil', 'caballo', 'rey']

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
const entero = (min: number, max: number) => min + Math.floor(aleatorio() * (max - min + 1))

function setAleatorio(): number[] {
  const conteo = [0, 0, 0, 0, 0]
  const total = entero(MIN_PIEZAS, MAX_PIEZAS)
  while (conteo.reduce((a, b) => a + b, 0) < total) {
    const i = entero(0, TIPOS.length - 1)
    if (conteo[i] < MAX_POR_TIPO) conteo[i]++
  }
  return conteo
}

const sets: Record<number, number[][]> = {}
for (const n of TAMANOS) {
  const aceptados: number[][] = []
  const vistos = new Set<string>()
  let intentos = 0
  while (aceptados.length < POR_TAMANO) {
    intentos++
    const conteo = setAleatorio()
    const clave = conteo.join(',')
    if (vistos.has(clave)) continue
    vistos.add(clave)

    const piezas = TIPOS.flatMap((tipo, i) => Array<TipoPieza>(conteo[i]).fill(tipo))
    const grafo = construir_grafo(n, piezas)
    const nuestro = resolver_exacto(grafo, { limiteMs: PRESUPUESTO_MS })
    if (!nuestro.completo) continue
    const comunidad = resolver_comunidad(grafo, { limiteMs: PRESUPUESTO_MS })
    if (!comunidad.completo) continue
    aceptados.push(conteo)
  }
  sets[n] = aceptados
  console.log(`n=${n}: ${aceptados.length} sets aceptados de ${intentos} intentos`)
}

const lineas = TAMANOS.map(
  (n) => `  ${n}: [\n${sets[n].map((c) => `    [${c.join(', ')}],`).join('\n')}\n  ],`,
)
const contenido = `// Generado por scripts/generar-sets-aleatorios.ts: no editar a mano.
// Sets que los dos algoritmos resuelven en menos de ${PRESUPUESTO_MS / 1000} s cada uno (medido en Node).
// Cada set: [reinas, torres, alfiles, caballos, reyes].

export const RANDOM_SETS: Record<number, readonly (readonly [number, number, number, number, number])[]> = {
${lineas.join('\n')}
}
`
const salida = fileURLToPath(new URL('../src/data/randomSets.ts', import.meta.url))
writeFileSync(salida, contenido)
console.log(`Guardado en ${salida}`)
