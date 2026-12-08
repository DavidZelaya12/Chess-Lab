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
 *  Los tableros probados tienen dimensiones desde 6×6 hasta 10×10.
 *  Se permite seleccionar entre 0 y 12 destinos.
 *
 * =============================================================================
 */

import assert from 'node:assert/strict'
import { test } from 'node:test'

import { resolver_held_karp } from './algoritmo_comunidad.ts'
import { resolver_ramificacion_poda } from './viajante_de_comercio.ts'

import {
  MAX_DESTINOS,
  MAX_TAMANO_TABLERO,
  MIN_DESTINOS,
  MIN_TAMANO_TABLERO,
  calcular_distancia_ruta,
  coordenadas_casilla,
  distancia_manhattan,
  nombre_casilla,
  total_casillas,
  validar_instancia,
  verificar_resultado,
} from './tsp.ts'

// =============================================================================
// DATOS DE PRUEBA COMPARTIDOS
// =============================================================================

const inicio = 0 // a8 en un tablero 8×8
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
  // Se comprueban los cinco tamaños permitidos.
  for (
    let tamano = MIN_TAMANO_TABLERO;
    tamano <= MAX_TAMANO_TABLERO;
    tamano++
  ) {
    const ultimaCasilla = total_casillas(tamano) - 1

    assert.deepEqual(
      coordenadas_casilla(0, tamano),
      {
        fila: 0,
        columna: 0,
      },
    )

    assert.deepEqual(
      coordenadas_casilla(ultimaCasilla, tamano),
      {
        fila: tamano - 1,
        columna: tamano - 1,
      },
    )

    assert.equal(nombre_casilla(0, tamano), `a${tamano}`)

    assert.equal(
      nombre_casilla(ultimaCasilla, tamano),
      `${String.fromCharCode(97 + tamano - 1)}1`,
    )
  }
})

test('mantiene la conversión original para el tablero 8×8', () => {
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

test('calcula la cantidad de casillas según el tamaño del tablero', () => {
  assert.equal(total_casillas(6), 36)
  assert.equal(total_casillas(7), 49)
  assert.equal(total_casillas(8), 64)
  assert.equal(total_casillas(9), 81)
  assert.equal(total_casillas(10), 100)
})

test('calcula la distancia Manhattan sin movimientos diagonales', () => {
  assert.equal(distancia_manhattan(0, 2), 2)
  assert.equal(distancia_manhattan(2, 18), 2)
  assert.equal(distancia_manhattan(0, 63), 14)
})

test('calcula correctamente las distancias en los cinco tamaños', () => {
  for (
    let tamano = MIN_TAMANO_TABLERO;
    tamano <= MAX_TAMANO_TABLERO;
    tamano++
  ) {
    const ultimaCasilla = total_casillas(tamano) - 1

    assert.equal(
      distancia_manhattan(0, ultimaCasilla, tamano),
      2 * (tamano - 1),
    )
  }
})

test('suma los tramos consecutivos de una ruta cerrada', () => {
  assert.equal(
    calcular_distancia_ruta(
      [inicio, destinoC8, destinoC6, inicio],
    ),
    8,
  )
})

test('acepta una instancia con inicio y destinos diferentes', () => {
  assert.equal(validar_instancia(instancia), null)
})

test('acepta instancias con los cinco tamaños de tablero', () => {
  for (
    let tamano = MIN_TAMANO_TABLERO;
    tamano <= MAX_TAMANO_TABLERO;
    tamano++
  ) {
    const caso = {
      tamanoTablero: tamano,
      inicio: 0,
      destinos: [1, 2],
    }

    assert.equal(validar_instancia(caso), null)
  }
})

test('rechaza tamaños de tablero fuera del intervalo permitido', () => {
  assert.match(
    validar_instancia({
      tamanoTablero: MIN_TAMANO_TABLERO - 1,
      inicio: 0,
      destinos: [],
    }) ?? '',
    /tamaño del tablero/,
  )

  assert.match(
    validar_instancia({
      tamanoTablero: MAX_TAMANO_TABLERO + 1,
      inicio: 0,
      destinos: [],
    }) ?? '',
    /tamaño del tablero/,
  )

  assert.match(
    validar_instancia({
      tamanoTablero: 6.5,
      inicio: 0,
      destinos: [],
    }) ?? '',
    /tamaño del tablero/,
  )
})

test('rechaza casillas fuera del tablero seleccionado', () => {
  assert.match(
    validar_instancia({
      tamanoTablero: 6,
      inicio: -1,
      destinos: [2],
    }) ?? '',
    /inicial/,
  )

  assert.match(
    validar_instancia({
      tamanoTablero: 6,
      inicio: 0,
      destinos: [36],
    }) ?? '',
    /destinos/,
  )

  assert.match(
    validar_instancia({
      tamanoTablero: 10,
      inicio: 0,
      destinos: [100],
    }) ?? '',
    /destinos/,
  )
})

test('rechaza destinos repetidos o iguales al inicio', () => {
  assert.match(
    validar_instancia({
      inicio: 0,
      destinos: [2, 2],
    }) ?? '',
    /diferentes/,
  )

  assert.match(
    validar_instancia({
      inicio: 0,
      destinos: [0],
    }) ?? '',
    /diferentes/,
  )
})

test('valida el mínimo y máximo permitido de destinos', () => {
  // Se permite ejecutar el algoritmo sin destinos.
  assert.equal(
    validar_instancia({
      tamanoTablero: 6,
      inicio: 0,
      destinos: [],
    }),
    null,
  )

  // Se permite utilizar exactamente el máximo de destinos.
  const instanciaMaxima = {
    tamanoTablero: 6,
    inicio: 0,
    destinos: Array.from(
      { length: MAX_DESTINOS },
      (_, i) => i + 1,
    ),
  }

  assert.equal(validar_instancia(instanciaMaxima), null)

  // Se rechaza cualquier cantidad superior al límite establecido.
  const instanciaExcedida = {
    tamanoTablero: 6,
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

  assert.equal(MIN_DESTINOS, 0)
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

test('el validador acepta una ruta sin destinos', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 55,
    destinos: [],
  }

  const resultado = {
    ruta: [55, 55],
    distancia: 0,
  }

  assert.deepEqual(
    verificar_resultado(caso, resultado),
    {
      valida: true,
      errores: [],
      distanciaCalculada: 0,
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
  assert.equal(resultado.completo, true)
})

test('Held-Karp resuelve una instancia sin destinos', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 55,
    destinos: [],
  }

  const resultado = resolver_held_karp(caso)

  assert.deepEqual(resultado.ruta, [55, 55])
  assert.equal(resultado.distancia, 0)
  assert.equal(resultado.completo, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
})

test('Held-Karp utiliza correctamente un tablero 10×10', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 0,
    destinos: [99],
  }

  const resultado = resolver_held_karp(caso)

  assert.deepEqual(resultado.ruta, [0, 99, 0])
  assert.equal(resultado.distancia, 36)
  assert.equal(resultado.completo, true)
})

test('Held-Karp rechaza instancias inválidas', () => {
  assert.throws(
    () =>
      resolver_held_karp({
        tamanoTablero: 11,
        inicio: 0,
        destinos: [],
      }),
    RangeError,
  )

  assert.throws(
    () =>
      resolver_held_karp({
        tamanoTablero: 8,
        inicio: 0,
        destinos: Array.from(
          { length: MAX_DESTINOS + 1 },
          (_, i) => i + 1,
        ),
      }),
    RangeError,
  )
})

test('Held-Karp marca como pospuesta una ejecución que alcanza el límite', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 0,
    destinos: [22, 45, 67, 99],
  }

  const resultado = resolver_held_karp(caso, {
    limiteMs: 0,
  })

  assert.equal(resultado.completo, false)
  assert.equal(resultado.pospuesta, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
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
  assert.equal(resultado.completo, true)
})

test('ramificación y poda resuelve una instancia sin destinos', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 55,
    destinos: [],
  }

  const resultado = resolver_ramificacion_poda(caso)

  assert.deepEqual(resultado.ruta, [55, 55])
  assert.equal(resultado.distancia, 0)
  assert.equal(resultado.completo, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
  )
})

test('ramificación y poda utiliza correctamente un tablero 10×10', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 0,
    destinos: [99],
  }

  const resultado = resolver_ramificacion_poda(caso)

  assert.deepEqual(resultado.ruta, [0, 99, 0])
  assert.equal(resultado.distancia, 36)
  assert.equal(resultado.completo, true)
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
        tamanoTablero: 11,
        inicio: 0,
        destinos: [],
      }),
    RangeError,
  )
})

test('ramificación y poda marca como pospuesta una ejecución que alcanza el límite', () => {
  const caso = {
    tamanoTablero: 10,
    inicio: 0,
    destinos: [22, 45, 67, 99],
  }

  const resultado = resolver_ramificacion_poda(caso, {
    limiteMs: 0,
  })

  assert.equal(resultado.completo, false)
  assert.equal(resultado.pospuesta, true)

  assert.equal(
    verificar_resultado(caso, resultado).valida,
    true,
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
//  Se incluyen diferentes tamaños de tablero para comprobar que
//  ambos algoritmos trabajan correctamente con las mismas dimensiones.
//
//  Esta prueba compara la exactitud de las soluciones,
//  no el rendimiento de los algoritmos.
//
// =============================================================================

test('ambos algoritmos encuentran la misma distancia óptima en los cinco tamaños', () => {
  const casos = [
    {
      tamanoTablero: 6,
      inicio: 0,
      destinos: [2, 14, 12],
    },
    {
      tamanoTablero: 7,
      inicio: 5,
      destinos: [8, 22, 31, 16],
    },
    {
      tamanoTablero: 8,
      inicio: 38,
      destinos: [10, 47, 14, 4],
    },
    {
      tamanoTablero: 9,
      inicio: 40,
      destinos: [8, 72, 17, 53, 23],
    },
    {
      tamanoTablero: 10,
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

test('ambos algoritmos encuentran distancia cero cuando no hay destinos', () => {
  const caso = {
    tamanoTablero: 6,
    inicio: 20,
    destinos: [],
  }

  const resultadoPropio = resolver_ramificacion_poda(caso)
  const resultadoComunidad = resolver_held_karp(caso)

  assert.deepEqual(resultadoPropio.ruta, [20, 20])
  assert.deepEqual(resultadoComunidad.ruta, [20, 20])

  assert.equal(resultadoPropio.distancia, 0)
  assert.equal(resultadoComunidad.distancia, 0)

  assert.equal(resultadoPropio.completo, true)
  assert.equal(resultadoComunidad.completo, true)
})
