import { colorStyle } from '../../lib/graphColoring'

type ColorLegendProps = {
  colores: number[]
  /** Muestra cuántas casillas lleva cada color (solo tiene sentido con un tablero). */
  counted?: boolean
}

/** Leyenda: cada color usado y, si se pide, cuántas casillas lo llevan. */
export function ColorLegend({ colores, counted = true }: ColorLegendProps) {
  const counts = new Map<number, number>()
  for (const color of colores) counts.set(color, (counts.get(color) ?? 0) + 1)
  const used = [...counts.keys()].sort((a, b) => a - b)

  return (
    <ul aria-label="Leyenda de colores" className="flex flex-wrap gap-1.5">
      {used.map((color) => (
        <li key={color} className="flex items-center gap-1 rounded-md bg-surface-container p-1">
          <span
            className="flex size-6 items-center justify-center rounded font-display text-label-md tabular"
            style={colorStyle(color)}
          >
            {color}
          </span>
          {counted && (
            <span className="pr-1 text-body-sm text-text-muted tabular">
              ×{counts.get(color)}
              <span className="sr-only"> casillas</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}
