import blackBishop from '../assets/pieces/black-bishop.webp'
import blackKing from '../assets/pieces/black-king.webp'
import blackKnight from '../assets/pieces/black-knight.webp'
import blackPawn from '../assets/pieces/black-pawn.webp'
import blackQueen from '../assets/pieces/black-queen.webp'
import blackRook from '../assets/pieces/black-rook.webp'
import whiteBishop from '../assets/pieces/white-bishop.webp'
import whiteKing from '../assets/pieces/white-king.webp'
import whiteKnight from '../assets/pieces/white-knight.webp'
import whitePawn from '../assets/pieces/white-pawn.webp'
import whiteQueen from '../assets/pieces/white-queen.webp'
import whiteRook from '../assets/pieces/white-rook.webp'

/** Letra FEN: mayúscula = blancas, minúscula = negras. */
export type PieceCode =
  | 'K'
  | 'Q'
  | 'R'
  | 'B'
  | 'N'
  | 'P'
  | 'k'
  | 'q'
  | 'r'
  | 'b'
  | 'n'
  | 'p'

/** Casilla en notación algebraica, p. ej. `e4`. */
export type Square = string

export type Position = Partial<Record<Square, PieceCode>>

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const
export const RANKS = [8, 7, 6, 5, 4, 3, 2, 1] as const

export const PIECE_IMAGES: Record<PieceCode, string> = {
  K: whiteKing,
  Q: whiteQueen,
  R: whiteRook,
  B: whiteBishop,
  N: whiteKnight,
  P: whitePawn,
  k: blackKing,
  q: blackQueen,
  r: blackRook,
  b: blackBishop,
  n: blackKnight,
  p: blackPawn,
}

const PIECE_NAMES: Record<string, string> = {
  k: 'rey',
  q: 'dama',
  r: 'torre',
  b: 'alfil',
  n: 'caballo',
  p: 'peón',
}

export function pieceName(code: PieceCode): string {
  const isWhite = code === code.toUpperCase()
  const name = PIECE_NAMES[code.toLowerCase()]
  const color =
    name === 'dama' || name === 'torre'
      ? isWhite
        ? 'blanca'
        : 'negra'
      : isWhite
        ? 'blanco'
        : 'negro'
  return `${name} ${color}`
}

export function squareAt(fileIndex: number, rankIndex: number): Square {
  return `${FILES[fileIndex]}${RANKS[rankIndex]}`
}

export function isDarkSquare(fileIndex: number, rankIndex: number): boolean {
  return (fileIndex + rankIndex) % 2 === 1
}

/** Lee solo el campo de piezas de una cadena FEN. */
export function parseFen(fen: string): Position {
  const position: Position = {}
  const rows = fen.split(' ')[0].split('/')
  rows.forEach((row, rankIndex) => {
    let fileIndex = 0
    for (const char of row) {
      const empty = Number(char)
      if (Number.isNaN(empty)) {
        position[squareAt(fileIndex, rankIndex)] = char as PieceCode
        fileIndex += 1
      } else {
        fileIndex += empty
      }
    }
  })
  return position
}

/** Saltos de caballo legales desde una casilla. */
export function knightMoves(square: Square): Square[] {
  const file = FILES.indexOf(square[0] as (typeof FILES)[number])
  const rank = Number(square.slice(1))
  const offsets = [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2],
  ]
  return offsets
    .map(([df, dr]) => [file + df, rank + dr] as const)
    .filter(([f, r]) => f >= 0 && f < 8 && r >= 1 && r <= 8)
    .map(([f, r]) => `${FILES[f]}${r}`)
}
