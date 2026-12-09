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
 *  trabaja sobre el grafo genérico. Es la línea base “de libro”. Usa los mismos
 *  recursos que el nuestro (recursos_comunes.ts).
 *
 *  Complejidad: peor caso O(2^V) (no se conoce una cota mejor para MCQ); cada
 *  llamada cuesta O(V²/32) por el coloreo. Devuelve el óptimo.
 * =============================================================================
 */
import { a_colocaciones, type Grafo, type Resultado } from './conjunto_independiente.ts'
import {
  compatibles,
  conjunto_lleno,
  crear_reloj,
  esta_vacio,
  interseccion,
  primero,
  quitar,
  restar,
  type Conjunto,
} from './recursos_comunes.ts'

/**
 * Clique máximo del complemento = conjunto independiente máximo del grafo de
 * conflictos. Algoritmo MCQ de Tomita y Seki.
 * Complejidad: O(2^V) en el peor caso.
 */
export function resolver_comunidad(grafo: Grafo, opciones: { limiteMs?: number } = {}): Resultado {
  const reloj = crear_reloj(opciones.limiteMs)
  const amigos = compatibles(grafo)
  const clique: number[] = []
  let mejor: number[] = []

  /** Amplía el clique con cada candidato, del color más alto al más bajo. */
  function expandir(candidatos: Conjunto): void {
    if (!reloj.contar()) return

    const { nodos, colores } = colorear(candidatos)
    for (let i = nodos.length - 1; i >= 0; i--) {
      // Poda: con un nodo por color, no se puede superar la mejor solución.
      if (clique.length + colores[i] <= mejor.length) return
      const v = nodos[i]
      clique.push(v)
      const siguientes = interseccion(candidatos, amigos[v])
      if (esta_vacio(siguientes)) {
        if (clique.length > mejor.length) mejor = [...clique]
      } else {
        expandir(siguientes)
      }
      clique.pop()
      quitar(candidatos, v)
      if (!reloj.completo) return
    }
  }

  /**
   * Coloreo voraz: cada color agrupa nodos que no pueden estar juntos en un
   * clique. Devuelve los nodos ordenados por color creciente.
   */
  function colorear(candidatos: Conjunto): { nodos: number[]; colores: number[] } {
    const sinColor = candidatos.slice()
    const nodos: number[] = []
    const colores: number[] = []
    let color = 0
    while (!esta_vacio(sinColor)) {
      color++
      const disponibles = sinColor.slice()
      for (let v = primero(disponibles); v !== -1; v = primero(disponibles)) {
        quitar(disponibles, v)
        quitar(sinColor, v)
        nodos.push(v)
        colores.push(color)
        // Los compatibles con v no pueden compartir su color.
        restar(disponibles, amigos[v])
      }
    }
    return { nodos, colores }
  }

  expandir(conjunto_lleno(grafo.nodos.length))

  return {
    colocadas: a_colocaciones(grafo, mejor),
    tiempoMs: reloj.tiempoMs,
    pasos: reloj.pasos,
    completo: reloj.completo,
  }
}
