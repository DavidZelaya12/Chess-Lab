
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { resolver_dsatur } from './algoritmo_comunidad.ts'
import { resolver_por_grupos } from './coloracion_grafos.ts'
import {
  construir_grafo,
  construir_grafo_aleatorio,
  construir_grafo_reinas,
  verificar_coloracion,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

const CALENTAMIENTO = 3
const REPETICIONES = 7

function grafo_completo(V: number): Grafo {
  const aristas: [number, number][] = []
  for (let u = 0; u < V; u++) for (let v = u + 1; v < V; v++) aristas.push([u, v])
  return construir_grafo(V, aristas)
}

const familias: { nombre: string; tamanos: number[]; crear: (V: number) => Grafo }[] = [
  { nombre: 'reinas', tamanos: [64, 256, 576, 1024], crear: (V) => construir_grafo_reinas(Math.sqrt(V)) },
  { nombre: 'completo', tamanos: [100, 200, 400, 800], crear: grafo_completo },
  { nombre: 'sin_aristas', tamanos: [500, 1000, 2000, 4000], crear: (V) => construir_grafo(V, []) },
  { nombre: 'aleatorio_p0.5', tamanos: [100, 200, 400, 800], crear: (V) => construir_grafo_aleatorio(V, 0.5, 1) },
]

const algoritmos: Record<string, (g: Grafo) => ResultadoColoracion> = {
  dsatur: resolver_dsatur,
  por_grupos: resolver_por_grupos,
}

function mediana(valores: number[]): number {
  const orden = [...valores].sort((a, b) => a - b)
  return orden[Math.floor(orden.length / 2)]
}

const filas: string[] = ['familia,vertices_V,aristas_E,algoritmo,colores,tiempo_ms_mediana']
for (const { nombre, tamanos, crear } of familias) {
  for (const V of tamanos) {
    const grafo = crear(V)
    for (const [algoritmo, resolver] of Object.entries(algoritmos)) {
      for (let i = 0; i < CALENTAMIENTO; i++) resolver(grafo)
      const tiempos: number[] = []
      let ultimo = resolver(grafo)
      for (let i = 0; i < REPETICIONES; i++) {
        ultimo = resolver(grafo)
        tiempos.push(ultimo.tiempoMs)
      }
      if (!verificar_coloracion(grafo, ultimo.colores).valida) {
        throw new Error(`Coloración inválida: ${nombre} V=${V} ${algoritmo}`)
      }
      const t = mediana(tiempos)
      filas.push(`${nombre},${V},${grafo.aristas},${algoritmo},${ultimo.numColores},${t.toFixed(3)}`)
      console.log(`${nombre.padEnd(15)} V=${String(V).padStart(4)} ${algoritmo.padEnd(10)} colores=${ultimo.numColores} ${t.toFixed(3)} ms`)
    }
  }
}

const salida = fileURLToPath(new URL('./escalamiento.csv', import.meta.url))
writeFileSync(salida, filas.join('\n') + '\n')
console.log(`\n${filas.length - 1} filas guardadas en ${salida}`)
