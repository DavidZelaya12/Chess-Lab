/**
 * =============================================================================
 *  PROBLEMA 3 · Pruebas del Problema del Viajante de Comercio (TSP)
 * =============================================================================
 *
 *  Uso desde la carpeta algoritmos/:
 *  npm run test:tsp
 *
 *  ORGANIZACIÓN:
 *
 *  1. Pruebas del modelo y validaciones del TSP.
 *  2. Pruebas del algoritmo de la comunidad: Held-Karp.
 *  3. Pruebas de nuestro algoritmo: Ramificación y Poda.
 *  4. Comparación de resultados entre ambos algoritmos.
 *
 * =============================================================================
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

// =============================================================================
// DATOS DE PRUEBA COMPARTIDOS
// =============================================================================

const inicio = 0 // a8
const destinoC8 = 2 // c8
const destinoC6 = 18 // c6

const instancia = {
  inicio,
  destinos: [destinoC8, destinoC6],
}

// =============================================================================
// 1. PRUEBAS DEL MODELO Y VALIDACIONES DEL TSP
// =============================================================================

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

test('valida el mínimo y máximo permitido de destinos', () => {
  // No se permite ejecutar el algoritmo sin destinos.
  assert.match(
    validar_instancia({ inicio: 0, destinos: [] }) ?? '',
    /al menos un destino/,
  )

  // Se permite utilizar exactamente el máximo de destinos.
  const instanciaMaxima = {
    inicio: 0,
    destinos: Array.from(
      { length: MAX_DESTINOS },
      (_, i) => i + 1,
    ),
  }

  assert.equal(validar_instancia(instanciaMaxima), null)

  // Se rechaza cualquier cantidad superior al límite establecido.
  const instanciaExcedida = {
    inicio: 0,
    destinos: Array.from(
      { length: MAX_DESTINOS + 1 },
      (_, i) => i + 1,
    ),
  }

  assert.equal(
    validar_instancia(instanciaExcedida),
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

// =============================================================================
// 2. PRUEBAS DEL ALGORITMO DE LA COMUNIDAD: HELD-KARP
// =============================================================================
//
//  Held-Karp utiliza programación dinámica para resolver el TSP.
//  Estas pruebas comprueban que encuentre recorridos óptimos,
//  reconstruya correctamente las rutas y rechace instancias inválidas.
//
// =============================================================================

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

// =============================================================================
// 3. PRUEBAS DE NUESTRO ALGORITMO: RAMIFICACIÓN Y PODA
// =============================================================================
//
//  Nuestro algoritmo explora diferentes órdenes de visita, priorizando
//  las alternativas con menor costo de arista y descartando ramas
//  que no pueden mejorar la mejor solución encontrada.
//
//  Estas pruebas comprueban la búsqueda, las podas y la validez
//  de los recorridos obtenidos.
//
// =============================================================================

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

  // Debe haber descartado al menos una rama.
  assert.ok((resultado.podas ?? 0) > 0)

  // Debe evaluar menos de las 24 permutaciones posibles.
  assert.ok(resultado.pasos < 24)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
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

// =============================================================================
// 4. COMPARACIÓN ENTRE NUESTRO ALGORITMO Y EL DE LA COMUNIDAD
// =============================================================================
//
//  Se ejecutan ambos algoritmos con las mismas instancias.
//
//  El objetivo es comprobar que:
//  - Ambos encuentren la misma distancia óptima.
//  - Ambos produzcan recorridos válidos.
//  - Ambos completen la búsqueda.
//
//  Esta prueba compara la exactitud de las soluciones,
//  no el rendimiento de los algoritmos.
//
// =============================================================================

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

    assert.equal(resultadoPropio.completo, true)
    assert.equal(resultadoComunidad.completo, true)

    assert.equal(
      verificar_resultado(caso, resultadoPropio).valida,
      true,
    )

    assert.equal(
      verificar_resultado(caso, resultadoComunidad).valida,
      true,
    )
  }
})
