import { useState } from 'react'
import { cn } from '../../lib/cn'
import { formatCount, formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  BOARD_SIZES,
  LIMIT_PRESETS,
  MAX_LIMIT,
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
  const { n, algoritmo, limiteNodos, usarClique } = config
  const busy = status === 'running'
  // Texto que se está escribiendo en L; null = se muestra el valor guardado.
  const [draft, setDraft] = useState<string | null>(null)
  const invalidLimit = draft !== null && parseLimit(draft) === null

  const changeLimit = (text: string) => {
    setDraft(text)
    const value = parseLimit(text)
    if (value !== null) onChange({ limiteNodos: value })
  }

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
            onClick={() => {
              setDraft(null)
              onReset()
            }}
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="limit-input" className="font-display text-label-md text-text-primary">
            Presupuesto L (nodos)
          </label>
          <div role="group" aria-label="Valores habituales de L" className="flex gap-1 rounded-lg bg-surface-container-lowest p-1">
            {LIMIT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={preset === limiteNodos && !invalidLimit}
                onClick={() => {
                  setDraft(null)
                  onChange({ limiteNodos: preset })
                }}
                className={segmentClass(preset === limiteNodos && !invalidLimit)}
              >
                {formatCount(preset)}
              </button>
            ))}
          </div>
          <input
            id="limit-input"
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_LIMIT}
            step={1}
            value={draft ?? String(limiteNodos)}
            onChange={(event) => changeLimit(event.target.value)}
            aria-invalid={invalidLimit}
            aria-describedby="limit-help"
            className={cn(
              'min-h-11 w-full rounded-lg border-2 bg-surface-container px-3 font-mono text-body-md text-text-primary tabular',
              invalidLimit ? 'border-error' : 'border-transparent',
            )}
          />
          <p id="limit-help" className={cn('text-body-sm', invalidLimit ? 'text-error' : 'text-text-muted')}>
            {invalidLimit
              ? `Escribe un entero entre 0 y ${formatInt(MAX_LIMIT)}.`
              : 'Lo usan DSATUR-BA y la variante n-reinas.'}
          </p>
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg bg-surface-container px-2.5">
          <input
            type="checkbox"
            checked={usarClique}
            onChange={(event) => onChange({ usarClique: event.target.checked })}
            className="size-5 accent-primary-container"
          />
          <span className="flex flex-col py-1.5">
            <span className="font-display text-label-lg text-text-primary">Clique inicial</span>
            <span className="text-body-sm text-text-muted">Da la cota inferior LB. DSATUR no la usa.</span>
          </span>
        </label>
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
          <Button icon="play_arrow" disabled={invalidLimit} onClick={() => onRun(algoritmo)} className="w-full">
            Resolver
          </Button>
          <Button
            variant="secondary"
            icon="view_column"
            disabled={invalidLimit}
            onClick={() => onRun('comparar')}
            className="w-full"
          >
            Comparar los tres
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

/** Entero entre 0 y MAX_LIMIT, o null si el texto no lo es. */
function parseLimit(text: string): number | null {
  const value = Number(text)
  return text.trim() !== '' && Number.isInteger(value) && value >= 0 && value <= MAX_LIMIT ? value : null
}

function segmentClass(active: boolean): string {
  return cn(
    'flex min-h-10 flex-1 items-center justify-center rounded-md text-label-md tabular transition-colors',
    active
      ? 'bg-primary-container text-on-primary'
      : 'text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary',
  )
}
