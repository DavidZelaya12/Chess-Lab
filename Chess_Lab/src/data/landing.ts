import { knightMoves } from '../lib/chess'

/** Posición de demostración del hero (decorativa, no sale de un motor real). */
export const HERO_FEN = '3q4/5p2/8/8/3N4/8/6K1/4R3 w - - 0 1'
export const HERO_ACTIVE_SQUARE = 'd4'
export const HERO_DOTS = knightMoves(HERO_ACTIVE_SQUARE)

export const HERO_ENGINE = {
  evaluation: '+0.8',
  evaluationLabel: 'Ventaja de evaluación',
  depth: '18 ply',
  nodes: '1.4M/s',
  solver: 'Warnsdorff (O(V))',
}

export const HERO_STATS = [
  { label: 'Suite curada', value: '3 retos NP-difíciles', tone: 'text-secondary' },
  { label: 'Solucionador exacto', value: 'Backtracking y PLE', tone: 'text-primary' },
  { label: 'Aproximación', value: 'Greedy y genéticos', tone: 'text-tertiary' },
] as const
