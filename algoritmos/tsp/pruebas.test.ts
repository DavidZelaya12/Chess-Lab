/**
 * Pruebas del modelo del problema TSP.
 * Uso desde la carpeta algoritmos/: npm run test:tsp
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolver_held_karp } from './algoritmo_comunidad.ts'
import { resolver_ramificacion_poda } from './viajante_de_comercio.ts'

import {
  MAX_DESTINOS,
  calcular_distancia_ruta,
  coordenadas_casilla,
  distancia_manhattan,
  nombre_casilla,
  validar_instancia,
  verificar_resultado,
} from './tsp.ts'

const inicio = 0 // a8
const destinoC8 = 2 // c8
const destinoC6 = 18 // c6

const instancia = {
  inicio,
  destinos: [destinoC8, destinoC6],
}

test('convierte los índices en coordenadas y nombres algebraicos', () => {
  assert.deepEqual(coordenadas_casilla(0), {
    fila: 0,
    columna: 0,
  })

  assert.deepEqual(coordenadas_casilla(63), {
    fila: 7,
    columna: 7,
  })

  assert.equal(nombre_casilla(0), 'a8')
  assert.equal(nombre_casilla(7), 'h8')
  assert.equal(nombre_casilla(56), 'a1')
  assert.equal(nombre_casilla(63), 'h1')
})

test('calcula la distancia Manhattan sin movimientos diagonales', () => {
  assert.equal(distancia_manhattan(0, 2), 2)
  assert.equal(distancia_manhattan(2, 18), 2)
  assert.equal(distancia_manhattan(0, 63), 14)
})

test('suma los tramos consecutivos de una ruta cerrada', () => {
  assert.equal(
    calcular_distancia_ruta([inicio, destinoC8, destinoC6, inicio]),
    8,
  )
})

test('acepta una instancia con inicio y destinos diferentes', () => {
  assert.equal(validar_instancia(instancia), null)
})

test('rechaza casillas fuera del tablero', () => {
  assert.match(
    validar_instancia({ inicio: -1, destinos: [2] }) ?? '',
    /inicial/,
  )

  assert.match(
    validar_instancia({ inicio: 0, destinos: [64] }) ?? '',
    /destinos/,
  )
})

test('rechaza destinos repetidos o iguales al inicio', () => {
  assert.match(
    validar_instancia({ inicio: 0, destinos: [2, 2] }) ?? '',
    /diferentes/,
  )

  assert.match(
    validar_instancia({ inicio: 0, destinos: [0] }) ?? '',
    /diferentes/,
  )
})

test('rechaza una instancia sin destinos o con demasiados destinos', () => {
  assert.match(
    validar_instancia({ inicio: 0, destinos: [] }) ?? '',
    /al menos un destino/,
  )

  assert.equal(
    validar_instancia({
      inicio: 0,
      destinos: Array.from(
        { length: MAX_DESTINOS + 1 },
        (_, i) => i + 1,
      ),
    }),
    `El máximo permitido es ${MAX_DESTINOS} destinos.`,
  )
})

test('el validador acepta una ruta completa y cerrada', () => {
  const ruta = [inicio, destinoC8, destinoC6, inicio]

  assert.deepEqual(
    verificar_resultado(instancia, {
      ruta,
      distancia: 8,
    }),
    {
      valida: true,
      errores: [],
      distanciaCalculada: 8,
    },
  )
})

test('el validador detecta destinos repetidos y una distancia incorrecta', () => {
  const verificacion = verificar_resultado(instancia, {
    ruta: [inicio, destinoC8, destinoC8, inicio],
    distancia: 999,
  })

  assert.equal(verificacion.valida, false)

  assert.ok(
    verificacion.errores.some((error) => error.includes('repite')),
  )

  assert.ok(
    verificacion.errores.some((error) =>
      error.includes('no visita el destino'),
    ),
  )

  assert.ok(
    verificacion.errores.some((error) => error.includes('no coincide')),
  )
})


test('Held-Karp encuentra un recorrido óptimo para dos destinos', () => {
  const resultado = resolver_held_karp(instancia)

  assert.equal(resultado.distancia, 8)
  assert.equal(resultado.completo, true)
  assert.ok(resultado.pasos > 0)

  const verificacion = verificar_resultado(instancia, resultado)

  assert.equal(verificacion.valida, true)
})

test('Held-Karp encuentra el recorrido óptimo para tres destinos', () => {
  const caso = {
    inicio: 0,
    destinos: [2, 18, 16],
  }

  const resultado = resolver_held_karp(caso)

  assert.equal(resultado.distancia, 8)
  assert.equal(resultado.completo, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
})

test('Held-Karp resuelve correctamente una instancia con un destino', () => {
  const caso = {
    inicio: 0,
    destinos: [63],
  }

  const resultado = resolver_held_karp(caso)

  assert.deepEqual(resultado.ruta, [0, 63, 0])
  assert.equal(resultado.distancia, 28)
})

test('Held-Karp rechaza instancias inválidas', () => {
  assert.throws(
    () => resolver_held_karp({ inicio: 0, destinos: [] }),
    RangeError,
  )
})


test('ramificación y poda encuentra el recorrido óptimo para dos destinos', () => {
  const resultado = resolver_ramificacion_poda(instancia)

  assert.equal(resultado.distancia, 8)
  assert.equal(resultado.completo, true)

  assert.equal(
    verificar_resultado(instancia, resultado).valida,
    true,
  )
})

test('ramificación y poda encuentra el recorrido óptimo para tres destinos', () => {
  const caso = {
    inicio: 0,
    destinos: [2, 18, 16],
  }

  const resultado = resolver_ramificacion_poda(caso)

  assert.equal(resultado.distancia, 8)
  assert.equal(resultado.completo, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
})

test('ramificación y poda resuelve una instancia con un destino', () => {
  const caso = {
    inicio: 0,
    destinos: [63],
  }

  const resultado = resolver_ramificacion_poda(caso)

  assert.deepEqual(resultado.ruta, [0, 63, 0])
  assert.equal(resultado.distancia, 28)
})

test('ramificación y poda descarta ramas que no mejoran la solución', () => {
  const caso = {
    inicio: 0,
    destinos: [2, 18, 16, 56],
  }

  const resultado = resolver_ramificacion_poda(caso)

  assert.ok((resultado.podas ?? 0) > 0)

  assert.ok(resultado.pasos < 24)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
})

test('ramificación y poda obtiene la misma distancia óptima que Held-Karp', () => {
  const casos = [
    {
      inicio: 0,
      destinos: [2, 18, 16],
    },
    {
      inicio: 38,
      destinos: [10, 47, 14, 4],
    },
    {
      inicio: 14,
      destinos: [55, 49, 53, 18, 31],
    },
  ]

  for (const caso of casos) {
    const resultadoPropio = resolver_ramificacion_poda(caso)
    const resultadoComunidad = resolver_held_karp(caso)

    assert.equal(
      resultadoPropio.distancia,
      resultadoComunidad.distancia,
    )

    assert.equal(
      verificar_resultado(caso, resultadoPropio).valida,
      true,
    )
  }
})

test('ramificación y poda rechaza instancias inválidas', () => {
  assert.throws(
    () =>
      resolver_ramificacion_poda({
        inicio: 0,
        destinos: [],
      }),
    RangeError,
  )
})

