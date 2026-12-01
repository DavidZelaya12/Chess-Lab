export type ProblemId = 1 | 2 | 3

export type ProblemStatus = 'draft'

export type Problem = {
  id: ProblemId
  /** Nombre provisional: se define más adelante con el equipo. */
  name: string
  /** Etiqueta del módulo, p. ej. “Módulo 01”. */
  module: string
  /** Contexto corto bajo el breadcrumb. */
  track: string
  status: ProblemStatus
  statusLabel: string
  workspaceType: string
  summary: string
  definitionPlaceholder: string
  /** Secciones reservadas de la card “Definición del problema”. */
  definitionSlots: { title: string; hint: string }[]
}

export type PieceCategory = 'royal' | 'major' | 'minor' | 'pawn'

export type PieceNote = { title: string; body: string }

export type PieceEntry = {
  id: 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn'
  name: string
  englishName: string
  fide: string
  fideNote?: string
  value: string
  category: PieceCategory
  tagline: string
  vectorTitle: string
  vectorFormula: string
  reach: string
  notes: [PieceNote, PieceNote]
  specialRule?: string
  board: MiniBoardSpec
  /** Términos extra para la búsqueda. */
  keywords: string[]
}

export type RuleParagraph = { label?: string; text: string }

export type RuleEntry = {
  id: string
  title: string
  summary: string
  paragraphs: RuleParagraph[]
  bullets?: string[]
  engineNote: { label: string; text: string; code?: string }
  keywords: string[]
}

/** Movimiento en la mini pizarra 5×5: fila y columna (0–4). */
export type MiniSquare = [row: number, col: number]

export type MiniBoardSpec = {
  piece: MiniSquare
  moves: MiniSquare[]
  captures?: MiniSquare[]
}
