/**
 * Ataques con dirección entre las piezas colocadas, para dibujar flechas.
 * `verificar` solo dice qué pares chocan; aquí se separa quién ataca a quién.
 */
import { ataca } from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import type { Colocacion, TipoPieza } from './independentSet'

export type Attack = {
  /** Identificador estable: casillas de origen y destino. */
  id: string
  from: number
  to: number
  /** Tipo de la pieza que ataca (define la forma de la flecha). */
  tipo: TipoPieza
  /** Las dos piezas se atacan entre sí: flecha con punta en ambos extremos. */
  mutual: boolean
}

/** Flechas a partir de los pares en conflicto. O(conflictos). */
export function directedAttacks(placements: Colocacion[], conflicts: [number, number][], n: number): Attack[] {
  const attacks: Attack[] = []
  for (const [i, j] of conflicts) {
    const a = placements[i]
    const b = placements[j]
    if (a.casilla === b.casilla) continue
    const ab = ataca(a.tipo, a.casilla, b.casilla, n)
    const ba = ataca(b.tipo, b.casilla, a.casilla, n)
    if (!ab && !ba) continue
    const [from, to] = ab ? [a, b] : [b, a]
    attacks.push({
      id: `${from.casilla}-${to.casilla}`,
      from: from.casilla,
      to: to.casilla,
      tipo: from.tipo,
      mutual: ab && ba,
    })
  }
  return attacks
}

/** Para cada casilla atacada, las colocaciones que la atacan. */
export function attackersBySquare(placements: Colocacion[], attacks: Attack[]): Map<number, Colocacion[]> {
  const bySquare = new Map(placements.map((p) => [p.casilla, p]))
  const result = new Map<number, Colocacion[]>()
  const add = (target: number, source: number) => {
    const attacker = bySquare.get(source)
    if (!attacker) return
    const list = result.get(target) ?? []
    list.push(attacker)
    result.set(target, list)
  }
  for (const attack of attacks) {
    add(attack.to, attack.from)
    if (attack.mutual) add(attack.from, attack.to)
  }
  return result
}
