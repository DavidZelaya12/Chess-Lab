import type { ReactNode } from 'react'

import { ChessBoard, type SquareMark } from '../board/ChessBoard'
import type { Square } from '../../lib/chess'
import { nombre_casilla } from '../../../../algoritmos/tsp/tsp'

type TspBoardProps = {
  inicio: number
  destinos: number[]
  ruta?: number[]
  label: string
  onSquareClick?: (casilla: number) => void
  className?: string
}

/** Tablero TSP: muestra el inicio, destinos y orden del recorrido. */
export function TspBoard({
  inicio,
  destinos,
  ruta,
  label,
  onSquareClick,
  className,
}: TspBoardProps) {
  const marks: Partial<Record<Square, SquareMark>> = {}
  const labels: Partial<Record<Square, ReactNode>> = {}

  const squareStart = nombre_casilla(inicio)

  // Destacar la casilla inicial.
  marks[squareStart] = 'active'

  // Si existe una solución, mostrar su orden de visita.
  // De lo contrario, mostrar el orden en que se seleccionaron los destinos.
  const orden = ruta
    ? ruta.slice(0, -1)
    : [inicio, ...destinos]

  orden.forEach((casilla, index) => {
    const square = nombre_casilla(casilla)

    if (casilla !== inicio) {
      marks[square] = 'selected'
    }

    labels[square] = (
      <span
        className={[
          'relative z-10 flex size-[52%] items-center justify-center rounded-full',
          'border-2 border-surface-container-high shadow-md',
          'font-display text-[clamp(8px,1.8vw,13px)] font-extrabold',
          casilla === inicio
            ? 'bg-primary-container text-on-primary'
            : 'bg-surface-container-lowest text-primary-fixed',
        ].join(' ')}
      >
        {index === 0 ? 'I' : index}
      </span>
    )
  })

  return (
    <ChessBoard
      label={label}
      marks={marks}
      labels={labels}
      onSquareClick={onSquareClick ? (square) => {
        const columna = square.charCodeAt(0) - 97
        const fila = 8 - Number(square[1])
        onSquareClick(fila * 8 + columna)
      } : undefined}
      className={className}
    />
  )
}
