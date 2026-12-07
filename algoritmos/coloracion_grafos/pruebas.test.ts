/**
 * Pruebas de la coloración de grafos. Usan el módulo de pruebas incluido en
 * Node (`node:test`), así que no hace falta instalar nada.
 *
 * Uso, desde algoritmos/:
 *   npm run test:coloracion
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolver_dsatur } from './algoritmo_comunidad.ts'
import {
  resolver_por_grupos,
  resolver_dsatur_ba,
  resolver_n_reinas,
  resolver_reinas_ba,
  type ResultadoBA,
} from './coloracion_grafos.ts'
import {
  clique_golosa,
  construir_grafo,
  construir_grafo_aleatorio,
  construir_grafo_reinas,
  verificar_coloracion,
  type Grafo,
  type ResultadoColoracion,
} from './grafo.ts'

const L = 20_000

/** Toda coloración que devuelva cualquier algoritmo tiene que ser propia. */
function comprobar<T extends ResultadoColoracion>(grafo: Grafo, resultado: T): T {
  const v = verificar_coloracion(grafo, resultado.colores)
  assert.deepEqual(v, { valida: true, conflictos: [], sinColor: [] })
  assert.equal(new Set(resultado.colores).size, resultado.numColores)
  return resultado
}

const dsatur = (g: Grafo) => comprobar(g, resolver_dsatur(g))
const ba = (g: Grafo, limiteNodos = L, usarClique = true): ResultadoBA =>
  comprobar(g, resolver_dsatur_ba(g, { limiteNodos, usarClique }))

const grupos = (g: Grafo) => comprobar(g, resolver_por_grupos(g))

/** Grafo desde pares de letras: A=0, B=1, … (el índice decide el último desempate). */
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
  // `grupos` ya pasa el resultado por el validador.
  grupos(construir_grafo_reinas(3))
})

test('referencia en reinas 5×5 a 10×10', () => {
  const casos = [
    // n, DSATUR, por grupos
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

/** Grafo de la prueba: A=0, B=1, …, G=6 (el índice decide el último desempate). */
function grafoEjemplo(): Grafo {
  const aristas = 'AB AF AG BE BG CD CE CF DE DF'.split(' ')
  const indice = (letra: string) => letra.charCodeAt(0) - 'A'.charCodeAt(0)
  return construir_grafo(
    7,
    aristas.map((a): [number, number] => [indice(a[0]), indice(a[1])]),
  )
}

test('grafo de ejemplo: DSATUR usa 4 colores y DSATUR-BA usa 3', () => {
  const g = grafoEjemplo()
  assert.equal(dsatur(g).numColores, 4)
  assert.equal(ba(g).numColores, 3)
})

test('triángulo: 3 colores', () => {
  const g = construir_grafo(3, [
    [0, 1],
    [1, 2],
    [0, 2],
  ])
  assert.equal(dsatur(g).numColores, 3)
  const r = ba(g)
  assert.equal(r.numColores, 3)
  assert.equal(r.demostracion, 'mejor_igual_LB')
})

test('camino A-B-C-D: 2 colores', () => {
  const g = construir_grafo(4, [
    [0, 1],
    [1, 2],
    [2, 3],
  ])
  assert.equal(dsatur(g).numColores, 2)
  assert.equal(ba(g).numColores, 2)
})

test('grafo de reinas: vértices y aristas', () => {
  // 3×3: las casillas que no se atacan son las 8 parejas a salto de caballo.
  const g = construir_grafo_reinas(3)
  assert.equal(g.vecinos.length, 9)
  assert.equal(g.aristas, 36 - 8)
  assert.equal(g.vecinos[4].length, 8)
})

test('reinas 3×3: óptimo 5, demostrado por búsqueda agotada', () => {
  const g = construir_grafo_reinas(3)
  dsatur(g)
  const r = ba(g)
  assert.equal(r.numColores, 5)
  assert.equal(r.cotaInferior, 4)
  assert.equal(r.demostracion, 'busqueda_agotada')
})

test('reinas 5×5: 5 colores, demostrado por la cota', () => {
  const g = construir_grafo_reinas(5)
  dsatur(g)
  const r = ba(g)
  assert.equal(r.numColores, 5)
  assert.equal(r.demostracion, 'mejor_igual_LB')
})

test('referencia sin clique inicial, L=20000', () => {
  const casos = [
    // n, DSATUR, DSATUR-BA
    [6, 9, 7],
    [7, 11, 8],
    [8, 12, 10],
    [9, 13, 11],
  ]
  for (const [n, normal, acotado] of casos) {
    const g = construir_grafo_reinas(n)
    assert.equal(dsatur(g).numColores, normal, `DSATUR n=${n}`)
    assert.equal(ba(g, L, false).numColores, acotado, `DSATUR-BA n=${n}`)
  }
})

test('la clique golosa es una clique', () => {
  const g = construir_grafo_reinas(6)
  const q = clique_golosa(g)
  // En 6×6 la regla golosa se queda en el bloque central 2×2: 4 casillas,
  // menos que una fila (6). Es una cota válida, pero no la mejor posible.
  assert.deepEqual(q, [14, 15, 20, 21])
  for (const u of q) for (const v of q) if (u !== v) assert.ok(g.vecinos[u].includes(v))
})

test('con L=0 no explora nada y devuelve la solución de DSATUR', () => {
  const g = construir_grafo_reinas(6)
  const r = ba(g, 0)
  assert.equal(r.pasos, 0)
  assert.equal(r.numColores, dsatur(g).numColores)
  assert.equal(r.demostracion, 'no_demostrado')
})

test('nunca supera el presupuesto', () => {
  const g = construir_grafo_reinas(8)
  for (const limite of [1, 10, 500]) assert.ok(ba(g, limite).pasos <= limite)
})

test('n reinas: n casillas que no se atacan, o null si no hay solución', () => {
  assert.equal(resolver_n_reinas(2), null)
  assert.equal(resolver_n_reinas(3), null)
  for (const n of [1, 4, 5, 8, 10]) {
    const reinas = resolver_n_reinas(n)
    assert.ok(reinas)
    assert.equal(reinas.length, n)
    const g = construir_grafo_reinas(n)
    for (const u of reinas) for (const v of reinas) assert.ok(!g.vecinos[u].includes(v))
  }
})

test('variante n-reinas: el color 1 es una solución de las n reinas', () => {
  for (let n = 4; n <= 9; n++) {
    const g = construir_grafo_reinas(n)
    const r = comprobar(g, resolver_reinas_ba(g, { limiteNodos: L }))
    assert.equal(r.colores.filter((c) => c === 1).length, n, `n=${n}`)
    assert.ok(r.pasos <= L)
    // Agotar la búsqueda con las reinas fijas no demuestra el óptimo global.
    if (r.demostracion === 'busqueda_agotada') assert.equal(r.alcance, 'reinas_fijas')
  }
})

test('variante n-reinas en 3×3 (sin solución) usa DSATUR-BA normal', () => {
  const g = construir_grafo_reinas(3)
  const r = comprobar(g, resolver_reinas_ba(g, { limiteNodos: L }))
  assert.equal(r.numColores, 5)
  assert.equal(r.alcance, 'global')
})

test('grafos aleatorios: reproducibles y coloraciones propias', () => {
  const a = construir_grafo_aleatorio(40, 0.5, 7)
  assert.deepEqual(a, construir_grafo_aleatorio(40, 0.5, 7))
  assert.equal(construir_grafo_aleatorio(10, 0, 1).aristas, 0)
  assert.equal(construir_grafo_aleatorio(10, 1, 1).aristas, 45)
  for (let semilla = 1; semilla <= 5; semilla++) {
    const g = construir_grafo_aleatorio(40, 0.5, semilla)
    assert.ok(ba(g).numColores <= dsatur(g).numColores)
    grupos(g)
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
