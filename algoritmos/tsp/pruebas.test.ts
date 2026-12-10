
/**
 * Pruebas del Problema del Viajante de Comercio (TSP).
 * Uso desde algoritmos/: npm run test:tsp
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'

import { resolver_backtracking_comunidad } from './algoritmo_comunidad.ts'
import { resolver_backtracking_exhaustivo } from './viajante_de_comercio.ts'
import {
  MAX_DESTINOS,
  MAX_TAMANO_TABLERO,
  MIN_TAMANO_TABLERO,
  calcular_distancia_ruta,
  coordenadas_casilla,
  distancia_manhattan,
  nombre_casilla,
  total_casillas,
  validar_instancia,
  verificar_resultado,
  type InstanciaTSP,
  type ResultadoTSP,
} from './tsp.ts'

/** Comprueba que un algoritmo devuelva una ruta completa y válida. */
function comprobar(i: InstanciaTSP, r: ResultadoTSP): ResultadoTSP {
  const v = verificar_resultado(i, r)
  assert.equal(v.valida, true, v.errores.join('; '))
  assert.equal(v.distanciaCalculada, r.distancia)
  return r
}

const comunidad = (i: InstanciaTSP) =>
  comprobar(i, resolver_backtracking_comunidad(i))
const propio = (i: InstanciaTSP) =>
  comprobar(i, resolver_backtracking_exhaustivo(i))

// MODELO Y VALIDACIONES

test('coordenadas, nombres y cantidad de casillas en tableros de 6×6 a 10×10', () => {
  for (let n = MIN_TAMANO_TABLERO; n <= MAX_TAMANO_TABLERO; n++) {
    const ultima = total_casillas(n) - 1
    assert.deepEqual(coordenadas_casilla(0, n), { fila: 0, columna: 0 })
    assert.deepEqual(coordenadas_casilla(ultima, n), {
      fila: n - 1,
      columna: n - 1,
    })
    assert.equal(nombre_casilla(0, n), `a${n}`)
    assert.equal(total_casillas(n), n * n)
  }
  assert.equal(nombre_casilla(63), 'h1')
})

test('distancia Manhattan y suma de una ruta cerrada', () => {
  assert.equal(distancia_manhattan(0, 2), 2)
  assert.equal(distancia_manhattan(2, 18), 2)
  assert.equal(distancia_manhattan(0, 63), 14)
  assert.equal(calcular_distancia_ruta([0, 2, 18, 0]), 8)
})

test('el modelo acepta tamaños permitidos y entre cero y doce destinos', () => {
  for (let n = MIN_TAMANO_TABLERO; n <= MAX_TAMANO_TABLERO; n++) {
    assert.equal(validar_instancia({ tamanoTablero: n, inicio: 0, destinos: [1, 2] }), null)
  }
  assert.equal(validar_instancia({ inicio: 0, destinos: [] }), null)
  assert.equal(
    validar_instancia({ inicio: 0, destinos: Array.from({ length: MAX_DESTINOS }, (_, i) => i + 1) }),
    null,
  )
})

test('el modelo rechaza tamaños, casillas, destinos repetidos y exceso de destinos', () => {
  for (const tamano of [MIN_TAMANO_TABLERO - 1, MAX_TAMANO_TABLERO + 1, 6.5]) {
    assert.notEqual(validar_instancia({ tamanoTablero: tamano, inicio: 0, destinos: [] }), null)
  }
  assert.notEqual(validar_instancia({ tamanoTablero: 6, inicio: -1, destinos: [2] }), null)
  assert.notEqual(validar_instancia({ tamanoTablero: 6, inicio: 0, destinos: [36] }), null)
  assert.notEqual(validar_instancia({ inicio: 0, destinos: [2, 2] }), null)
  assert.notEqual(validar_instancia({ inicio: 0, destinos: [0] }), null)
  assert.notEqual(
    validar_instancia({ inicio: 0, destinos: Array.from({ length: MAX_DESTINOS + 1 }, (_, i) => i + 1) }),
    null,
  )
})

test('el verificador detecta rutas repetidas, destinos faltantes y distancias incorrectas', () => {
  const v = verificar_resultado(
    { inicio: 0, destinos: [2, 18] },
    { ruta: [0, 2, 2, 0], distancia: 999 },
  )
  assert.equal(v.valida, false)
  assert.ok(v.errores.length >= 3)
})

// ALGORITMOS Y COMPARACIÓN

test('ambos algoritmos encuentran el óptimo para dos y tres destinos', () => {
  const casos: InstanciaTSP[] = [
    { inicio: 0, destinos: [2, 18] },
    { inicio: 0, destinos: [2, 18, 16] },
  ]
  for (const caso of casos) {
    const a = comunidad(caso)
    const b = propio(caso)
    assert.equal(a.distancia, b.distancia)
    assert.equal(a.completo, true)
    assert.equal(b.completo, true)
  }
})

test('ambos resuelven cero destinos, un destino y un tablero 10×10', () => {
  const casos: InstanciaTSP[] = [
    { tamanoTablero: 10, inicio: 55, destinos: [] },
    { inicio: 0, destinos: [63] },
    { tamanoTablero: 10, inicio: 0, destinos: [99] },
  ]
  for (const caso of casos) {
    const a = comunidad(caso)
    const b = propio(caso)
    assert.equal(a.distancia, b.distancia)
  }
})

test('la comunidad utiliza la poda MST y visita menos estados que el exhaustivo', () => {
  const caso = { inicio: 0, destinos: [2, 18, 16, 56] }
  const a = comunidad(caso)
  const b = propio(caso)
  assert.ok((a.podas ?? 0) > 0)
  assert.ok(a.pasos < b.pasos)
  assert.equal(a.distancia, b.distancia)
})

test('nuestro algoritmo explora todas las permutaciones y no realiza podas', () => {
  const r = propio({ inicio: 0, destinos: [2, 18, 16, 56] })
  // 1 + 4 + 12 + 24 + 24 = 65 estados recursivos.
  assert.equal(r.pasos, 65)
  assert.equal(r.podas ?? 0, 0)
})

test('ambos algoritmos coinciden en instancias de los cinco tamaños de tablero', () => {
  const casos: InstanciaTSP[] = [
    { tamanoTablero: 6, inicio: 0, destinos: [2, 14, 12] },
    { tamanoTablero: 7, inicio: 5, destinos: [8, 22, 31, 16] },
    { tamanoTablero: 8, inicio: 38, destinos: [10, 47, 14, 4] },
    { tamanoTablero: 9, inicio: 40, destinos: [8, 72, 17, 53, 23] },
    { tamanoTablero: 10, inicio: 14, destinos: [55, 49, 53, 18, 31] },
  ]
  for (const caso of casos) {
    const a = comunidad(caso)
    const b = propio(caso)
    assert.equal(a.distancia, b.distancia)
    assert.equal(a.completo, true)
    assert.equal(b.completo, true)
  }
})

test('ambos devuelven una ruta válida si se agota el límite de tiempo', () => {
  const caso = { tamanoTablero: 10, inicio: 0, destinos: [22, 45, 67, 99] }
  for (const resolver of [resolver_backtracking_comunidad, resolver_backtracking_exhaustivo]) {
    const r = resolver(caso, { limiteMs: 0 })
    assert.equal(r.completo, false)
    assert.equal(r.pospuesta, true)
    comprobar(caso, r)
  }
})

test('ambos algoritmos rechazan una instancia inválida', () => {
  const caso = { tamanoTablero: 11, inicio: 0, destinos: [] }
  assert.throws(() => resolver_backtracking_comunidad(caso), RangeError)
  assert.throws(() => resolver_backtracking_exhaustivo(caso), RangeError)
})
