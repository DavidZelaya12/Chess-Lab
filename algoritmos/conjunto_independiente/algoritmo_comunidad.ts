/**
 * =============================================================================
 *  PROBLEMA 1 · Algoritmo de la comunidad: clique máximo de Tomita y Seki (MCQ)
 * =============================================================================
 *
 *  Algoritmo aprobado por la comunidad contra el que se compara nuestro
 *  algoritmo (`resolver_exacto` en conjunto_independiente.ts).
 *
 *  Referencias
 *  - E. Tomita y T. Seki (2003). "An efficient branch-and-bound algorithm for
 *    finding a maximum clique". Discrete Mathematics and Theoretical Computer
 *    Science (DMTCS 2003), LNCS 2731, 278–289. Algoritmo MCQ.
 *  - C. Bron y J. Kerbosch (1973). "Algorithm 457: finding all cliques of an
 *    undirected graph". Communications of the ACM 16(9), 575–577. MCQ es un
 *    descendiente directo: misma recursión sobre R (clique) y P (candidatos).
 *  - P. San Segundo, D. Rodríguez-Losada y A. Jiménez (2011). "An exact
 *    bit-parallel algorithm for the maximum clique problem". Computers &
 *    Operations Research 38(2), 571–581. Implementación con conjuntos de bits.
 *
 *  Idea
 *  - Un conjunto independiente de G es un clique del grafo complemento Ḡ
 *    (dos nodos son adyacentes en Ḡ si pueden estar juntos). Por eso el máximo
 *    de piezas es el clique máximo de Ḡ.
 *  - Ramificación y poda: se amplía el clique R con cada candidato v de P y se
 *    recurre con P ∩ N(v).
 *  - Cota por coloreo: se colorea P de forma voraz (dos nodos adyacentes en Ḡ
 *    no comparten color). Un clique usa a lo sumo un nodo de cada color, así
 *    que si |R| + colores ≤ mejor, la rama no puede mejorar.
 *  - Los candidatos se recorren de mayor a menor color, como en el paper.
 *  - Orden inicial: el de los nodos del grafo (por pieza y casilla). El paper
 *    lo deja como parámetro; con este orden, los nodos de una misma pieza
 *    caen en el mismo color y la cota nunca supera las piezas restantes.
 *
 *  A diferencia de nuestro algoritmo, no sabe nada de piezas ni casillas:
 *  trabaja sobre el grafo genérico. Es la línea base “de libro”.
 *
 *  Complejidad: peor caso O(2^V) (no se conoce una cota mejor para MCQ); cada
 *  llamada cuesta O(V²/32) por el coloreo con conjuntos de bits. Devuelve el
 *  óptimo.
 * =============================================================================
 */
import { a_colocaciones, type Grafo, type Resultado } from './conjunto_independiente.ts'

/**
 * Clique máximo del complemento = conjunto independiente máximo del grafo de
 * conflictos. Algoritmo MCQ de Tomita y Seki con conjuntos de bits.
 * Complejidad: O(2^V) en el peor caso.
 */
export function resolver_comunidad(grafo: Grafo, opciones: { limiteMs?: number } = {}): Resultado {
  const inicio = performance.now()
  const limiteMs = opciones.limiteMs ?? Infinity
  const V = grafo.nodos.length
  const palabras = Math.ceil(V / 32)

  // compatibles[v]: vecinos de v en el complemento (nodos que pueden estar junto a v).
  const compatibles: Uint32Array[] = []
  for (let v = 0; v < V; v++) {
    const fila = new Uint32Array(palabras)
    for (let u = 0; u < V; u++) if (u !== v) fila[u >>> 5] |= 1 << (u & 31)
    for (const w of grafo.vecinos[v]) fila[w >>> 5] &= ~(1 << (w & 31))
    compatibles.push(fila)
  }

  let mejor: number[] = []
  const R: number[] = []
  let pasos = 0
  let completo = true

  function expandir(P: Uint32Array): void {
    pasos++
    if ((pasos & 1023) === 0 && performance.now() - inicio > limiteMs) completo = false
    if (!completo) return

    const { nodos, colores } = colorear(P)

    // De mayor a menor color: la cota |R| + color se va haciendo más estricta.
    for (let i = nodos.length - 1; i >= 0; i--) {
      if (R.length + colores[i] <= mejor.length) return
      const v = nodos[i]
      R.push(v)
      const nuevoP = interseccion(P, compatibles[v])
      if (vacio(nuevoP)) {
        if (R.length > mejor.length) mejor = [...R]
      } else {
        expandir(nuevoP)
      }
      R.pop()
      P[v >>> 5] &= ~(1 << (v & 31))
      if (!completo) return
    }
  }

  /**
   * Coloreo voraz secuencial: cada clase de color es un conjunto
   * independiente de Ḡ. Devuelve los nodos ordenados por color creciente.
   */
  function colorear(P: Uint32Array): { nodos: number[]; colores: number[] } {
    const sinColor = P.slice()
    const nodos: number[] = []
    const colores: number[] = []
    let color = 0
    while (!vacio(sinColor)) {
      color++
      const disponibles = sinColor.slice()
      for (let i = 0; i < palabras; i++) {
        while (disponibles[i] !== 0) {
          const bajo = disponibles[i] & -disponibles[i]
          const v = (i << 5) + (31 - Math.clz32(bajo))
          disponibles[i] ^= bajo
          sinColor[i] &= ~bajo
          nodos.push(v)
          colores.push(color)
          // Los compatibles con v no pueden compartir su color.
          for (let j = i; j < palabras; j++) disponibles[j] &= ~compatibles[v][j]
        }
      }
    }
    return { nodos, colores }
  }

  const todos = new Uint32Array(palabras)
  for (let v = 0; v < V; v++) todos[v >>> 5] |= 1 << (v & 31)
  expandir(todos)

  return {
    colocadas: a_colocaciones(grafo, mejor),
    tiempoMs: performance.now() - inicio,
    pasos,
    completo,
  }
}

// --- Conjuntos de bits (O(V/32) por operación) -------------------------------

function interseccion(a: Uint32Array, b: Uint32Array): Uint32Array {
  const r = new Uint32Array(a.length)
  for (let i = 0; i < a.length; i++) r[i] = a[i] & b[i]
  return r
}

function vacio(a: Uint32Array): boolean {
  for (let i = 0; i < a.length; i++) if (a[i] !== 0) return false
  return true
}
