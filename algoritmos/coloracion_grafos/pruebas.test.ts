import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolver_dsatur } from './algoritmo_comunidad.ts'
import { resolver_por_grupos } from './coloracion_grafos.ts'
import {
  clique_golosa,
  clique_reinas,
  construir_grafo,
  construir_grafo_aleatorio,
  construir_grafo_reinas,
  verificar_coloracion,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

function comprobar<T extends ResultadoColoracion>(grafo: Grafo, resultado: T): T {
  const v = verificar_coloracion(grafo, resultado.colores)
  assert.deepEqual(v, { valida: true, conflictos: [], sinColor: [] })
  assert.equal(new Set(resultado.colores).size, resultado.numColores)
  return resultado
}

const dsatur = (g: Grafo) => comprobar(g, resolver_dsatur(g))
const grupos = (g: Grafo) => comprobar(g, resolver_por_grupos(g))

function grafoDeLetras(V: number, pares: string): Grafo {
  const indice = (letra: string) => letra.charCodeAt(0) - 'A'.charCodeAt(0)
  return construir_grafo(
    V,
    pares.split(' ').map((a): [number, number] => [indice(a[0]), indice(a[1])]),
  )
}

test('por grupos: 3 colores donde DSATUR usa 4', () => {
  const g = grafoDeLetras(7, 'AB AF AG BE BG CD CE CF DE DF')
  assert.equal(grupos(g).numColores, 3)
  assert.equal(dsatur(g).numColores, 4)
})

test('por grupos: un camino usa 2 colores', () => {
  const g = grafoDeLetras(6, 'AD AF BC BE CD')
  assert.equal(grupos(g).numColores, 2)
})

test('por grupos: triángulo 3, y reinas 3×3 válida', () => {
  assert.equal(grupos(grafoDeLetras(3, 'AB BC AC')).numColores, 3)
  grupos(construir_grafo_reinas(3))
})

test('referencia en reinas 5×5 a 10×10', () => {
  const casos = [
    [5, 5, 5],
    [6, 9, 8],
    [7, 11, 9],
    [8, 12, 10],
    [9, 13, 11],
    [10, 14, 13],
  ]
  for (const [n, comunidad, propio] of casos) {
    const g = construir_grafo_reinas(n)
    assert.equal(dsatur(g).numColores, comunidad, `DSATUR n=${n}`)
    assert.equal(grupos(g).numColores, propio, `por grupos n=${n}`)
  }
})

test('por grupos: grafo vacío, sin aristas y completo', () => {
  assert.equal(grupos(construir_grafo(0, [])).numColores, 0)
  assert.equal(grupos(construir_grafo_aleatorio(10, 0, 1)).numColores, 1)
  assert.equal(grupos(construir_grafo_aleatorio(10, 1, 1)).numColores, 10)
})

test('grafo de reinas: vértices y aristas', () => {
  const g = construir_grafo_reinas(3)
  assert.equal(g.vecinos.length, 9)
  assert.equal(g.aristas, 36 - 8)
  assert.equal(g.vecinos[4].length, 8)
})

test('la clique golosa es una clique', () => {
  const g = construir_grafo_reinas(6)
  const q = clique_golosa(g)
  assert.deepEqual(q, [14, 15, 20, 21])
  for (const u of q) for (const v of q) if (u !== v) assert.ok(g.vecinos[u].includes(v))
})

test('grafos aleatorios: reproducibles y coloraciones propias', () => {
  const a = construir_grafo_aleatorio(40, 0.5, 7)
  assert.deepEqual(a, construir_grafo_aleatorio(40, 0.5, 7))
  assert.equal(construir_grafo_aleatorio(10, 0, 1).aristas, 0)
  assert.equal(construir_grafo_aleatorio(10, 1, 1).aristas, 45)
  for (let semilla = 1; semilla <= 5; semilla++) {
    const g = construir_grafo_aleatorio(40, 0.5, semilla)
    const cota = clique_golosa(g).length
    assert.ok(dsatur(g).numColores >= cota)
    assert.ok(grupos(g).numColores >= cota)
  }
})

test('el validador detecta conflictos y vértices sin color', () => {
  const g = construir_grafo(3, [[0, 1]])
  assert.deepEqual(verificar_coloracion(g, [1, 1, 0]), {
    valida: false,
    conflictos: [[0, 1]],
    sinColor: [2],
  })
  assert.equal(verificar_coloracion(g, [1, 2]).valida, false)
})

test('cota de reinas: una fila obliga a usar al menos n colores', () => {
  for (let n = 5; n <= 10; n++) {
    const g = construir_grafo_reinas(n)
    const q = clique_reinas(g, n)
    assert.equal(q.length, n, `n=${n}`)
    for (const u of q) for (const v of q) if (u !== v) assert.ok(g.vecinos[u].includes(v))
  }
})

test('cota de reinas en 3×3: conserva la clique golosa si es mayor que la fila', () => {
  const g = construir_grafo_reinas(3)
  assert.equal(clique_reinas(g, 3).length, clique_golosa(g).length)
  assert.equal(clique_golosa(g).length, 4)
})
