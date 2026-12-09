import { PIECE_IMAGES } from '../../lib/chess'
import { cn } from '../../lib/cn'
import { PIECE_TYPES, type PieceCounts, type TipoPieza } from '../../lib/independentSet'
import { Button } from '../ui/Button'

type PieceSetPanelProps = {
  counts: PieceCounts
  total: number
  brush: TipoPieza
  placed: (tipo: TipoPieza) => number
  disabled: boolean
  onBrush: (tipo: TipoPieza) => void
  onGenerate: () => void
}

/**
 * Paleta del set: cada fila elige la pieza que se coloca. El set no se edita;
 * se genera uno nuevo con el botón. El tablero es siempre 8×8.
 */
export function PieceSetPanel({ counts, total, brush, placed, disabled, onBrush, onGenerate }: PieceSetPanelProps) {
  return (
    <section aria-labelledby="set-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <h2 id="set-title" className="flex items-baseline gap-2 font-display text-label-lg text-text-primary">
        Set de piezas
        <span className="font-body text-body-sm text-text-muted tabular">
          {total} {total === 1 ? 'pieza' : 'piezas'}
        </span>
      </h2>

      <ul className="flex flex-col gap-1">
        {PIECE_TYPES.map(({ tipo, code, singular, plural }) => {
          const value = counts[tipo]
          const left = value - placed(tipo)
          const active = brush === tipo
          return (
            <li key={tipo}>
              <button
                type="button"
                aria-pressed={active}
                aria-label={`Colocar ${singular.toLowerCase()}: quedan ${left} de ${value}`}
                disabled={disabled || value === 0}
                onClick={() => onBrush(tipo)}
                className={cn(
                  'flex min-h-12 w-full items-center gap-2.5 rounded-lg border-2 px-2 text-left transition-colors disabled:opacity-40',
                  active
                    ? 'border-primary-container bg-primary-container/15'
                    : 'border-transparent bg-surface-container enabled:hover:bg-surface-card-hover',
                )}
              >
                <img src={PIECE_IMAGES[code]} alt="" className={cn('size-9 shrink-0', left === 0 && 'opacity-40')} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-display text-label-lg text-text-primary">{plural}</span>
                  <span className="text-body-sm text-text-muted tabular">
                    {value === 0 ? 'No hay en este set' : left === 0 ? 'Todas colocadas' : `Quedan ${left}`}
                  </span>
                </span>
                <span className="w-9 shrink-0 text-center font-display text-headline-sm text-text-primary tabular">
                  ×{value}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      <Button variant="secondary" icon="casino" disabled={disabled} onClick={onGenerate} className="w-full">
        Generar set de piezas
      </Button>
    </section>
  )
}
