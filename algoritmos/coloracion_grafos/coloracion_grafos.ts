import { contar_colores, type Grafo, type ResultadoColoracion } from './grafo.ts'

function vecinos_sin_color(grafo: Grafo, colores: number[], v: number): number {
  let cuenta = 0
  for (const w of grafo.vecinos[v]) if (colores[w] === 0) cuenta++
  return cuenta
}

function elegir_primero(grafo: Grafo, colores: number[], candidatos: number[]): number {
  let elegido = candidatos[0]
  let mayor = vecinos_sin_color(grafo, colores, elegido)
  for (const v of candidatos) {
    const cuenta = vecinos_sin_color(grafo, colores, v)
    if (cuenta > mayor) {
      elegido = v
      mayor = cuenta
    }
  }
  return elegido
}

function elegir_siguiente(grafo: Grafo, colores: number[], candidatos: number[]): number {
  const esCandidato = new Array<boolean>(colores.length).fill(false)
  for (const v of candidatos) esCandidato[v] = true

  let elegido = -1
  let menorDentro = Infinity
  let mayorSinColor = -1
  for (const v of candidatos) {
    let dentro = 0
    for (const w of grafo.vecinos[v]) if (esCandidato[w]) dentro++
    const sinColor = vecinos_sin_color(grafo, colores, v)
    if (dentro < menorDentro || (dentro === menorDentro && sinColor > mayorSinColor)) {
      elegido = v
      menorDentro = dentro
      mayorSinColor = sinColor
    }
  }
  return elegido
}

export function colorear_por_grupos(grafo: Grafo): number[] {
  const colores = new Array<number>(grafo.vecinos.length).fill(0)
  let sinColorear = colores.length
  let color = 0

  while (sinColorear > 0) {
    color++
    let candidatos: number[] = []
    for (let v = 0; v < colores.length; v++) if (colores[v] === 0) candidatos.push(v)
    let primero = true

    while (candidatos.length > 0) {
      const v = primero
        ? elegir_primero(grafo, colores, candidatos)
        : elegir_siguiente(grafo, colores, candidatos)
      primero = false
      colores[v] = color
      sinColorear--
      const adyacentes = new Set(grafo.vecinos[v])
      candidatos = candidatos.filter((u) => u !== v && !adyacentes.has(u))
    }
  }
  return colores
}

export function resolver_por_grupos(grafo: Grafo): ResultadoColoracion {
  const inicio = performance.now()
  const colores = colorear_por_grupos(grafo)
  const tiempoMs = performance.now() - inicio
  return { colores, numColores: contar_colores(colores), tiempoMs }
}
