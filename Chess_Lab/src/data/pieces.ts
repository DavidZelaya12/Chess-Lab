import type { MiniSquare, PieceCategory, PieceEntry } from './types'

const CENTER: MiniSquare = [2, 2]
const SIZE = 5

const ORTHOGONAL = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
]
const DIAGONAL = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]
const KNIGHT = [
  [1, 2],
  [2, 1],
  [2, -1],
  [1, -2],
  [-1, -2],
  [-2, -1],
  [-2, 1],
  [-1, 2],
]

/** Casillas alcanzables desde el centro de la pizarra 5×5. */
function reach(directions: number[][], maxSteps = SIZE): MiniSquare[] {
  const squares: MiniSquare[] = []
  for (const [dr, dc] of directions) {
    for (let step = 1; step <= maxSteps; step++) {
      const row = CENTER[0] + dr * step
      const col = CENTER[1] + dc * step
      if (row < 0 || row >= SIZE || col < 0 || col >= SIZE) break
      squares.push([row, col])
    }
  }
  return squares
}

export const PIECES: PieceEntry[] = [
  {
    id: 'king',
    name: 'Rey',
    englishName: 'King',
    fide: 'K',
    value: '∞ / Condición de victoria',
    category: 'royal',
    tagline: 'K • Monarca',
    vectorTitle: 'Métrica de Chebyshev',
    vectorFormula: 'max(|Δx|, |Δy|) = 1',
    reach:
      'Alcance: 8 casillas contiguas. Nunca puede quedar junto al rey rival ni entrar en jaque.',
    notes: [
      {
        title: 'Enroque',
        body: 'Movimiento doble con la torre, sin piezas intermedias ni casillas bajo ataque.',
      },
      {
        title: 'Seguridad inviolable',
        body: 'No puede moverse a ninguna casilla amenazada por piezas enemigas.',
      },
    ],
    board: { piece: CENTER, moves: reach([...ORTHOGONAL, ...DIAGONAL], 1) },
    keywords: ['king', 'enroque', 'castling', 'jaque', 'mate', 'monarca', 'chebyshev'],
  },
  {
    id: 'queen',
    name: 'Dama',
    englishName: 'Queen',
    fide: 'Q',
    value: '9 puntos',
    category: 'major',
    tagline: 'Q • Máxima movilidad',
    vectorTitle: 'Unión ortogonal + diagonal',
    vectorFormula: 'Δx=0 ∨ Δy=0 ∨ |Δx|=|Δy|',
    reach:
      'Controla hasta 27 casillas a la vez desde el centro de un tablero 8×8.',
    notes: [
      {
        title: 'Superposición T+A',
        body: 'Replica exactamente los vectores de la torre y del alfil unificados.',
      },
      {
        title: 'Línea de visión',
        body: 'No puede saltar piezas: su trayectoria termina en una captura o un bloqueo.',
      },
    ],
    board: { piece: CENTER, moves: reach([...ORTHOGONAL, ...DIAGONAL]) },
    keywords: ['queen', 'reina', 'n-queens', 'n reinas', 'ocho reinas', 'diagonal', 'combinatoria'],
  },
  {
    id: 'rook',
    name: 'Torre',
    englishName: 'Rook',
    fide: 'R',
    value: '5 puntos',
    category: 'major',
    tagline: 'R • Pieza pesada',
    vectorTitle: 'Vectores ortogonales',
    vectorFormula: 'Δx = 0 ∨ Δy = 0',
    reach:
      'Exactamente 14 casillas accesibles en un tablero vacío, sin importar su coordenada.',
    notes: [
      {
        title: 'Dominio de columnas',
        body: 'Clave para cortar al rey rival y penetrar en la 7.ª u 8.ª fila.',
      },
      {
        title: 'Pieza de enroque',
        body: 'Pasa al otro lado del rey para protegerlo en el enroque corto o largo.',
      },
    ],
    board: { piece: CENTER, moves: reach(ORTHOGONAL) },
    keywords: ['rook', 'ortogonal', 'horizontal', 'vertical', 'enroque', 'castling'],
  },
  {
    id: 'bishop',
    name: 'Alfil',
    englishName: 'Bishop',
    fide: 'B',
    value: '3 puntos',
    category: 'minor',
    tagline: 'B • Pieza menor',
    vectorTitle: 'Vectores diagonales',
    vectorFormula: '|Δx| = |Δy| > 0',
    reach:
      'Restricción de color estricta: un alfil solo recorre las 32 casillas de su color.',
    notes: [
      {
        title: 'Pareja de alfiles',
        body: 'Los dos alfiles, de distinto color, se complementan para cubrir las 64 casillas.',
      },
      {
        title: 'Fianchetto',
        body: 'Ubicación en g2/b2/g7/b7 que maximiza el alcance de la gran diagonal.',
      },
    ],
    board: { piece: CENTER, moves: reach(DIAGONAL) },
    keywords: ['bishop', 'diagonal', 'color', 'casillas blancas', 'casillas negras', 'fianchetto'],
  },
  {
    id: 'knight',
    name: 'Caballo',
    englishName: 'Knight',
    fide: 'N',
    fideNote: '(K es el rey)',
    value: '3 puntos',
    category: 'minor',
    tagline: 'N • Movimiento discreto',
    vectorTitle: 'Salto en “L”',
    vectorFormula: '{Δx, Δy} = {±1, ±2}',
    reach:
      '¡La única pieza que puede saltar por encima de otras! Cambia de color de casilla en cada salto.',
    notes: [
      {
        title: 'Inmune al bloqueo',
        body: 'Las piezas intermedias no obstaculizan su destino ni sus ataques.',
      },
      {
        title: 'Horquillas',
        body: 'Ataca a la vez piezas de alto valor sin exponerse a respuestas directas.',
      },
    ],
    board: { piece: CENTER, moves: reach(KNIGHT, 1) },
    keywords: ['knight', "knight's tour", 'recorrido del caballo', 'warnsdorff', 'l-shape', 'salto', 'horquilla', 'fork'],
  },
  {
    id: 'pawn',
    name: 'Peón',
    englishName: 'Pawn',
    fide: '(vacío)',
    value: '1 punto',
    category: 'pawn',
    tagline: 'P • Alma del ajedrez',
    vectorTitle: 'Avance ortogonal / captura diagonal',
    vectorFormula: 'Paso: (y+1, x) • Captura: (y+1, x±1)',
    reach:
      'La única pieza que avanza de forma distinta a como captura, y nunca retrocede.',
    notes: [
      {
        title: 'Paso doble inicial',
        body: 'Puede avanzar 2 casillas en su primera jugada, si quiere.',
      },
      {
        title: 'Coronación',
        body: 'Al llegar a la 8.ª fila se convierte de inmediato en D, T, A o C.',
      },
    ],
    specialRule: 'Captura al paso (a.p.)',
    board: {
      piece: [3, 2],
      moves: [
        [2, 2],
        [1, 2],
      ],
      captures: [
        [2, 1],
        [2, 3],
      ],
    },
    keywords: ['pawn', 'peon', 'en passant', 'al paso', 'coronación', 'promoción', 'promotion'],
  },
]

export type PieceFilter = 'all' | PieceCategory

export const PIECE_FILTERS: { id: PieceFilter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'royal', label: 'Realeza' },
  { id: 'major', label: 'Mayores (T, D)' },
  { id: 'minor', label: 'Menores (A, C)' },
  { id: 'pawn', label: 'Peón' },
]
