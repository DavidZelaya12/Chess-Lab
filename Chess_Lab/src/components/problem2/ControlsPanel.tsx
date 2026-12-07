import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  BOARD_SIZES,
  type Algorithm,
  type Config,
  type GraphStats,
  type SolveMode,
} from '../../lib/graphColoring'
import type { SolverStatus } from '../../lib/useGraphColoringSolver'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

type ControlsPanelProps = {
  config: Config
  status: SolverStatus
  running: Algorithm[]
  elapsedMs: number
  graph: GraphStats | null
  onChange: (changes: Partial<Config>) => void
  onRun: (mode: SolveMode) => void
  onCancel: () => void
  onReset: () => void
}

/** Parámetros del cálculo y botones para resolver, comparar o cancelar. */
export function ControlsPanel({
  config,
  status,
  running,
  elapsedMs,
  graph,
  onChange,
  onRun,
  onCancel,
  onReset,
}: ControlsPanelProps) {
  const { n, algoritmo } = config
  const busy = status === 'running'
  return (
    <section aria-labelledby="controls-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="controls-title" className="font-display text-label-lg text-text-primary">
          Configuración
        </h2>
        <div className="flex items-center gap-1">
          {graph && (
            <span
              className="text-body-sm text-text-muted tabular"
              title={`Grafo construido en ${formatMs(graph.construccionMs)}`}
            >
              {formatInt(graph.vertices)} vértices · {formatInt(graph.aristas)} aristas
            </span>
          )}
          <button
            type="button"
            aria-label="Restablecer"
            title="Restablecer"
            disabled={busy}
            onClick={onReset}
            className="flex size-11 items-center justify-center rounded-md text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary disabled:opacity-40"
          >
            <Icon name="restart_alt" className="text-[20px]" />
          </button>
        </div>
      </div>

      <fieldset disabled={busy} className="flex min-w-0 flex-col gap-3 disabled:opacity-60">
        <div role="group" aria-label="Tamaño del tablero" className="flex gap-1 rounded-lg bg-surface-container-lowest p-1">
          {BOARD_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={size === n}
              aria-label={`Tablero ${size}×${size}`}
              onClick={() => onChange({ n: size })}
              className={segmentClass(size === n)}
            >
              {size}
            </button>
          ))}
        </div>

        <div role="group" aria-label="Algoritmo" className="flex flex-col gap-1">
          {ALGORITHMS.map((id) => {
            const active = id === algoritmo
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ algoritmo: id })}
                className={cn(
                  'flex min-h-12 flex-col justify-center rounded-lg border-2 px-2.5 py-1.5 text-left transition-colors',
                  active ? 'border-primary-container bg-primary-container/15' : 'border-transparent bg-surface-container',
                )}
              >
                <span className="font-display text-label-lg text-text-primary">{ALGORITHM_INFO[id].name}</span>
                <span className="text-body-sm text-text-muted">{ALGORITHM_INFO[id].detail}</span>
              </button>
            )
          })}
        </div>

      </fieldset>

      {busy ? (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container p-2 pl-3">
          <p role="status" className="flex min-w-0 items-center gap-2 text-body-sm text-on-surface">
            <Icon name="progress_activity" className="text-[20px] text-primary motion-safe:animate-spin" />
            <span className="min-w-0">
              {running[0] ? ALGORITHM_INFO[running[0]].name : 'Calculando'}…{' '}
              <span className="font-mono text-primary tabular">{formatMs(elapsedMs)}</span>
            </span>
          </p>
          <Button variant="secondary" icon="stop" onClick={onCancel} className="min-h-10 shrink-0 px-3 py-1.5">
            Cancelar
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <Button icon="play_arrow" onClick={() => onRun(algoritmo)} className="w-full">
            Resolver
          </Button>
          <Button variant="secondary" icon="view_column" onClick={() => onRun('comparar')} className="w-full">
            Comparar los dos
          </Button>
          {status === 'cancelled' && (
            <p role="status" className="text-body-sm text-text-muted">
              Cálculo cancelado.
            </p>
          )}
          {status === 'error' && (
            <p role="alert" className="text-body-sm text-error">
              No se pudo ejecutar el algoritmo. Recarga la página e inténtalo de nuevo.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function segmentClass(active: boolean): string {
  return cn(
    'flex min-h-10 flex-1 items-center justify-center rounded-md text-label-md tabular transition-colors',
    active
      ? 'bg-primary-container text-on-primary'
      : 'text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary',
  )
}
