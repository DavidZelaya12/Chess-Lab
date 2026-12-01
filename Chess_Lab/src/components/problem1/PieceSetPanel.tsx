import { PIECE_IMAGES } from '../../lib/chess'
import { cn } from '../../lib/cn'
import {
  BOARD_SIZES,
  MAX_PER_TYPE,
  MAX_TOTAL,
  PIECE_TYPES,
  type PieceCounts,
  type TipoPieza,
} from '../../lib/independentSet'
import { Icon } from '../ui/Icon'

type PieceSetPanelProps = {
  n: number
  counts: PieceCounts
  total: number
  brush: TipoPieza
  placed: (tipo: TipoPieza) => number
  disabled: boolean
  onBrush: (tipo: TipoPieza) => void
  onSizeChange: (n: number) => void
  onCountChange: (tipo: TipoPieza, value: number) => void
  onRandom: () => void
  onReset: () => void
}

/**
 * Paleta y configuración en uno: cada fila elige la pieza que se coloca y
 * ajusta cuántas hay en el set. Arriba, el tamaño del tablero.
 */
export function PieceSetPanel({
  n,
  counts,
  total,
  brush,
  placed,
  disabled,
  onBrush,
  onSizeChange,
  onCountChange,
  onRandom,
  onReset,
}: PieceSetPanelProps) {
  const inRange = total >= 10 && total <= 16

  return (
    <section aria-labelledby="set-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="set-title" className="flex items-baseline gap-2 font-display text-label-lg text-text-primary">
          Set de piezas
          <span
            title="Sugerido: de 10 a 16 piezas"
            className={cn('font-body text-body-sm tabular', inRange ? 'text-text-muted' : 'text-error')}
          >
            {total} {total === 1 ? 'pieza' : 'piezas'}
            {!inRange && ' · sugerido 10 a 16'}
          </span>
        </h2>
        <div className="flex gap-0.5">
          <IconAction icon="casino" label="Set aleatorio" disabled={disabled} onClick={onRandom} />
          <IconAction icon="restart_alt" label="Restablecer" disabled={disabled} onClick={onReset} />
        </div>
      </div>

      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-3 disabled:opacity-60">
        <div role="group" aria-label="Tamaño del tablero" className="flex gap-1 rounded-lg bg-surface-container-lowest p-1">
          {BOARD_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={size === n}
              aria-label={`Tablero ${size}×${size}`}
              onClick={() => onSizeChange(size)}
              className={cn(
                'flex min-h-10 flex-1 items-center justify-center rounded-md text-label-md tabular transition-colors',
                size === n
                  ? 'bg-primary-container text-on-primary'
                  : 'text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary',
              )}
            >
              {size}
            </button>
          ))}
        </div>

        <ul className="flex flex-col gap-1">
          {PIECE_TYPES.map(({ tipo, code, singular, plural }) => {
            const value = counts[tipo]
            const left = value - placed(tipo)
            const active = brush === tipo
            const canAdd = value < MAX_PER_TYPE && total < MAX_TOTAL
            return (
              <li
                key={tipo}
                className={cn(
                  'flex items-center gap-1 rounded-lg border-2 pr-1 transition-colors',
                  active ? 'border-primary-container bg-primary-container/15' : 'border-transparent bg-surface-container',
                )}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={`Colocar ${singular.toLowerCase()}: quedan ${left}`}
                  onClick={() => onBrush(tipo)}
                  className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 text-left"
                >
                  <img src={PIECE_IMAGES[code]} alt="" className={cn('size-9 shrink-0', left === 0 && 'opacity-40')} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-display text-label-lg text-text-primary">{plural}</span>
                    <span className="text-body-sm text-text-muted tabular">
                      {left === 0 ? 'Todas colocadas' : `Quedan ${left}`}
                    </span>
                  </span>
                </button>
                <Stepper
                  label={plural.toLowerCase()}
                  value={value}
                  canAdd={canAdd}
                  onChange={(next) => onCountChange(tipo, next)}
                />
              </li>
            )
          })}
        </ul>
      </fieldset>
    </section>
  )
}

function Stepper({
  label,
  value,
  canAdd,
  onChange,
}: {
  label: string
  value: number
  canAdd: boolean
  onChange: (value: number) => void
}) {
  const buttonClass =
    'flex size-11 items-center justify-center rounded-md bg-surface-card-hover text-text-primary transition-colors enabled:hover:bg-surface-container-high disabled:opacity-40'
  return (
    <div className="flex shrink-0 items-center gap-0.5">
      <button
        type="button"
        aria-label={`Quitar una pieza: ${label}`}
        disabled={value === 0}
        onClick={() => onChange(value - 1)}
        className={buttonClass}
      >
        <Icon name="remove" className="text-[18px]" />
      </button>
      <output aria-label={`${label}: ${value}`} className="w-7 text-center font-display text-label-lg text-text-primary tabular">
        {value}
      </output>
      <button
        type="button"
        aria-label={`Añadir una pieza: ${label}`}
        disabled={!canAdd}
        onClick={() => onChange(value + 1)}
        className={buttonClass}
      >
        <Icon name="add" className="text-[18px]" />
      </button>
    </div>
  )
}

function IconAction({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: string
  label: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-11 items-center justify-center rounded-md text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary disabled:opacity-40"
    >
      <Icon name={icon} className="text-[20px]" />
    </button>
  )
}
