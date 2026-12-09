/**
 * =============================================================================
 *  PROBLEMA 1 · Recursos comunes de los dos algoritmos
 * =============================================================================
 *
 *  Los dos algoritmos (el de la comunidad y el nuestro) usan exactamente estas
 *  herramientas y nada más:
 *
 *  - Conjuntos de nodos guardados como bits: el nodo v es el bit v.
 *  - `compatibles(grafo)`: para cada nodo, los nodos que pueden estar junto a
 *    él en el tablero (los que NO son vecinos en el grafo de conflictos).
 *  - Un reloj que cuenta las llamadas recursivas y corta al pasar el límite
 *    de tiempo.
 *
 *  Así la comparación mide solo la idea de cada algoritmo, no quién tiene
 *  mejores herramientas.
 *
 *  Complejidad: cada operación sobre un conjunto cuesta O(V/32), con V nodos.
 * =============================================================================
 */
import type { Grafo } from './conjunto_independiente.ts'

/** Conjunto de nodos: el bit v de la palabra v/32 indica si v está dentro. */
export type Conjunto = Uint32Array

/** Conjunto con todos los nodos del 0 al V−1. O(V/32). */
export function conjunto_lleno(V: number): Conjunto {
  const conjunto = new Uint32Array(Math.ceil(V / 32))
  for (let v = 0; v < V; v++) agregar(conjunto, v)
  return conjunto
}

/** ¿El nodo v está en el conjunto? O(1). */
export function contiene(conjunto: Conjunto, v: number): boolean {
  return (conjunto[v >>> 5] & (1 << (v & 31))) !== 0
}

/** Agrega el nodo v. O(1). */
export function agregar(conjunto: Conjunto, v: number): void {
  conjunto[v >>> 5] |= 1 << (v & 31)
}

/** Quita el nodo v. O(1). */
export function quitar(conjunto: Conjunto, v: number): void {
  conjunto[v >>> 5] &= ~(1 << (v & 31))
}

/** Nodos que están en los dos conjuntos (conjunto nuevo). O(V/32). */
export function interseccion(a: Conjunto, b: Conjunto): Conjunto {
  const resultado = new Uint32Array(a.length)
  for (let i = 0; i < a.length; i++) resultado[i] = a[i] & b[i]
  return resultado
}

/** Quita de `a` todos los nodos de `b` (modifica `a`). O(V/32). */
export function restar(a: Conjunto, b: Conjunto): void {
  for (let i = 0; i < a.length; i++) a[i] &= ~b[i]
}

/** ¿El conjunto no tiene nodos? O(V/32). */
export function esta_vacio(conjunto: Conjunto): boolean {
  for (let i = 0; i < conjunto.length; i++) if (conjunto[i] !== 0) return false
  return true
}

/** El nodo de menor número del conjunto, o −1 si está vacío. O(V/32). */
export function primero(conjunto: Conjunto): number {
  for (let i = 0; i < conjunto.length; i++) {
    if (conjunto[i] !== 0) return i * 32 + (31 - Math.clz32(conjunto[i] & -conjunto[i]))
  }
  return -1
}

/**
 * Para cada nodo, el conjunto de nodos compatibles con él: los que pueden
 * estar en el tablero al mismo tiempo. Es el complemento de sus vecinos.
 * Complejidad: O(V²/32) tiempo y memoria.
 */
export function compatibles(grafo: Grafo): Conjunto[] {
  const V = grafo.nodos.length
  return grafo.vecinos.map((vecinos, v) => {
    const conjunto = conjunto_lleno(V)
    quitar(conjunto, v)
    for (const w of vecinos) quitar(conjunto, w)
    return conjunto
  })
}

export interface Reloj {
  /** Cuenta una llamada recursiva. Devuelve false si ya se pasó del límite. */
  contar(): boolean
  readonly pasos: number
  readonly completo: boolean
  readonly tiempoMs: number
}

/** Reloj de búsqueda: cuenta pasos y revisa el tiempo cada 1024 llamadas. O(1). */
export function crear_reloj(limiteMs = Infinity): Reloj {
  const inicio = performance.now()
  let pasos = 0
  let completo = true
  return {
    contar() {
      pasos++
      if ((pasos & 1023) === 0 && performance.now() - inicio > limiteMs) completo = false
      return completo
    },
    get pasos() {
      return pasos
    },
    get completo() {
      return completo
    },
    get tiempoMs() {
      return performance.now() - inicio
    },
  }
}
