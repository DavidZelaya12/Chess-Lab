import {
  BOARD_SIZES,
  MAX_PER_TYPE,
  MAX_TOTAL,
  PIECE_TYPES,
  type PieceCounts,
  type TipoPieza,
} from '../../lib/independentSet'
import { PIECE_IMAGES } from '../../lib/chess'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Panel, Segmented } from './Panel'

type ConfigPanelProps = {
  n: number
  counts: PieceCounts
  total: number
  /** Piezas colocadas a mano (para avisar qué pasa al cambiar el tamaño). */
  placedCount: number
  disabled: boolean
  onSizeChange: (n: number) => void
  onCountChange: (tipo: TipoPieza, value: number) => void
  onRandom: () => void
  onReset: () => void
}

export function ConfigPanel({
  n,
  counts,
  total,
  placedCount,
  disabled,
  onSizeChange,
  onCountChange,
  onRandom,
  onReset,
}: ConfigPanelProps) {
  const inRange = total >= 10 && total <= 16

  return (
    <Panel
      title="Configuración"
      titleId="config-title"
      icon="tune"
      aside={
        <span className="rounded bg-surface-container-lowest px-2 py-1 font-mono text-label-md text-primary tabular">
          {n}×{n} · {total} piezas
        </span>
      }
    >
      <fieldset disabled={disabled} className="flex min-w-0 flex-col gap-4 disabled:opacity-60">
        <div className="flex flex-col gap-2">
          <p className="text-label-md uppercase tracking-wider text-text-muted">
            Tamaño del tablero
          </p>
          <Segmented
            label="Tamaño del tablero"
            value={n}
            onChange={onSizeChange}
            options={BOARD_SIZES.map((size) => ({ value: size, label: `${size}` }))}
          />
          {placedCount > 0 && (
            <p className="text-body-sm text-text-muted">
              Al cambiar el tamaño, tus piezas conservan su casilla (a1 sigue siendo a1).
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-label-md uppercase tracking-wider text-text-muted">Set de piezas</p>
            <p className={inRange ? 'text-body-sm text-text-muted' : 'text-body-sm text-error'}>
              Sugerido: 10 a 16
            </p>
          </div>
          <ul className="flex flex-col gap-1.5">
            {PIECE_TYPES.map(({ tipo, code, plural }) => {
              const value = counts[tipo]
              const canAdd = value < MAX_PER_TYPE && total < MAX_TOTAL
              return (
                <li
                  key={tipo}
                  className="flex items-center gap-3 rounded-lg bg-surface-container px-2 py-1.5"
                >
                  <img src={PIECE_IMAGES[code]} alt="" className="size-9 shrink-0" />
                  <span className="min-w-0 flex-1 font-display text-label-lg text-text-primary">
                    {plural}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Quitar una pieza: ${plural.toLowerCase()}`}
                      disabled={value === 0}
                      onClick={() => onCountChange(tipo, value - 1)}
                      className="flex size-10 items-center justify-center rounded-md bg-surface-card-hover text-text-primary transition-colors enabled:hover:bg-surface-container-high disabled:opacity-40"
                    >
                      <Icon name="remove" className="text-[20px]" />
                    </button>
                    <output
                      aria-label={`${plural}: ${value}`}
                      className="w-8 text-center font-display text-headline-sm text-text-primary tabular"
                    >
                      {value}
                    </output>
                    <button
                      type="button"
                      aria-label={`Añadir una pieza: ${plural.toLowerCase()}`}
                      disabled={!canAdd}
                      onClick={() => onCountChange(tipo, value + 1)}
                      className="flex size-10 items-center justify-center rounded-md bg-surface-card-hover text-text-primary transition-colors enabled:hover:bg-surface-container-high disabled:opacity-40"
                    >
                      <Icon name="add" className="text-[20px]" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          <Button variant="secondary" icon="casino" onClick={onRandom}>
            Set aleatorio
          </Button>
          <Button variant="ghost" icon="restart_alt" onClick={onReset}>
            Restablecer
          </Button>
        </div>
      </fieldset>
    </Panel>
  )
}
