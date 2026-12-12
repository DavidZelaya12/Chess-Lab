import {
  contar_colores,
  crear_estado,
  pintar,
  seleccionar_vertice,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

export function resolver_dsatur(grafo: Grafo): ResultadoColoracion {
  const inicio = performance.now()
  const estado = crear_estado(grafo)
  while (estado.sinColorear > 0) {
    const v = seleccionar_vertice(grafo, estado)
    let color = 1
    while (estado.usos[v][color] > 0) color++
    pintar(grafo, estado, v, color)
  }
  return {
    colores: estado.colores,
    numColores: contar_colores(estado.colores),
    tiempoMs: performance.now() - inicio,
  }
}
