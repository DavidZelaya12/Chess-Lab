import type { ReactNode } from 'react'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  EXACT_LIMIT_MS,
  type Algorithm,
  type GraphStats,
  type Resultado,
  type SolveMode,
} from '../../lib/independentSet'
import { formatCount, formatInt, formatMs, formatRatio } from '../../lib/format'
import type { SolverStatus } from '../../lib/useIndependentSetSolver'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Panel } from './Panel'

type SolverPanelProps = {
  total: number
  status: SolverStatus
  running: Algorithm[]
  elapsedMs: number
  graph: GraphStats | null
  results: Partial<Record<Algorithm, Resultado>>
  onRun: (mode: SolveMode) => void
  onCancel: () => void
  onShow: (algorithm: Algorithm) => void
}

export function SolverPanel({
  total,
  status,
  running,
  elapsedMs,
  graph,
  results,
  onRun,
  onCancel,
  onShow,
}: SolverPanelProps) {
  const busy = status === 'running'
  const { comunidad, nuestro } = results

  return (
    <Panel title="Resolver" titleId="solver-title" icon="memory">
      {busy ? (
        <div className="flex flex-col gap-3 rounded-lg bg-surface-container p-3 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="flex items-center gap-2 text-body-md text-on-surface">
            <Icon name="progress_activity" className="text-[22px] text-primary motion-safe:animate-spin" />
            <span>
              Calculando{running[0] ? ` ${ALGORITHM_INFO[running[0]].name.toLowerCase()}` : ''}…{' '}
              <span className="font-mono text-primary tabular">{formatMs(elapsedMs)}</span>
            </span>
          </p>
          <Button variant="secondary" icon="stop" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button icon="play_arrow" disabled={total === 0} onClick={() => onRun('ambos')} className="w-full">
            Resolver con ambos
          </Button>
          <div role="group" aria-label="Ejecutar solo un algoritmo" className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
            {ALGORITHMS.map((id) => (
              <Button key={id} variant="secondary" disabled={total === 0} onClick={() => onRun(id)} className="px-3">
                {ALGORITHM_INFO[id].name}
              </Button>
            ))}
          </div>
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

      {graph && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-text-muted">
          <Icon name="hub" className="text-[18px] text-primary" />
          Grafo de conflictos:
          <span className="text-on-surface tabular">{formatInt(graph.nodos)} nodos</span>·
          <span className="text-on-surface tabular">{formatInt(graph.aristas)} aristas</span>·
          <span className="tabular">{formatMs(graph.construccionMs)}</span>
        </p>
      )}

      <ul className="flex flex-col gap-2">
        {ALGORITHMS.map((id) => {
          const info = ALGORITHM_INFO[id]
          const result = results[id]
          const pending = running.includes(id)
          return (
            <li key={id} className="flex flex-col gap-2 rounded-lg bg-surface-container p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-display text-label-lg text-text-primary">{info.name}</p>
                  <p className="text-body-sm text-text-muted">{info.detail}</p>
                </div>
                {result && (
                  <button
                    type="button"
                    onClick={() => onShow(id)}
                    aria-label={`Ver la solución: ${info.name.toLowerCase()}`}
                    className="flex min-h-9 shrink-0 items-center gap-1 rounded-md px-2 text-label-md text-primary hover:bg-surface-card-hover"
                  >
                    <Icon name="visibility" className="text-[18px]" />
                    Ver
                  </button>
                )}
              </div>
              {result ? (
                <dl className="grid grid-cols-3 gap-2">
                  <Metric label="Piezas">
                    {result.colocadas.length}
                    <span className="text-body-sm text-text-muted">/{total}</span>
                  </Metric>
                  <Metric label="Tiempo">{formatMs(result.tiempoMs)}</Metric>
                  <Metric label="Llamadas">
                    <span title={formatInt(result.pasos)}>{formatCount(result.pasos)}</span>
                  </Metric>
                </dl>
              ) : (
                <p className="text-body-sm text-text-muted">
                  {pending
                    ? running[0] === id
                      ? 'Calculando…'
                      : 'En cola…'
                    : 'Sin ejecutar con esta configuración.'}
                </p>
              )}
              {result && !result.completo && (
                <p className="flex items-start gap-1.5 text-body-sm text-error">
                  <Icon name="timer_off" className="text-[16px]" />
                  Se detuvo a los {EXACT_LIMIT_MS / 1000} s: es la mejor solución encontrada, no se garantiza el óptimo.
                </p>
              )}
            </li>
          )
        })}
      </ul>

      {comunidad && nuestro && <Comparison comunidad={comunidad} nuestro={nuestro} />}
    </Panel>
  )
}

/** Algoritmo de la comunidad contra el nuestro: mismo resultado y cuál es más rápido. */
function Comparison({ comunidad, nuestro }: { comunidad: Resultado; nuestro: Resultado }) {
  const theirs = comunidad.colocadas.length
  const ours = nuestro.colocadas.length
  const both = comunidad.completo && nuestro.completo
  const speedup = comunidad.tiempoMs / Math.max(nuestro.tiempoMs, 0.01)
  const faster = speedup >= 1
  const factor = faster ? speedup : 1 / speedup
  // Si el más lento se cortó, su tiempo real es mayor: el factor es una cota inferior.
  const lowerBound = faster ? !comunidad.completo && nuestro.completo : !nuestro.completo && comunidad.completo

  let verdict: string
  if (both) {
    verdict = theirs === ours ? `Coinciden: ambos colocan ${ours} piezas.` : `No coinciden (${theirs} contra ${ours}).`
  } else if (ours !== theirs) {
    verdict = `Uno no terminó: el nuestro coloca ${ours} y el de la comunidad ${theirs}.`
  } else {
    verdict = `Ambos llegan a ${ours} piezas, pero uno no terminó.`
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border-l-4 border-primary-container bg-surface-container-lowest p-3">
      <div className="min-w-0">
        <p className="font-display text-label-lg text-text-primary">Comunidad vs. nuestro</p>
        <p className={cn('text-body-sm', both && theirs !== ours ? 'text-error' : 'text-text-muted')}>
          {verdict}
        </p>
      </div>
      <p className="shrink-0 text-right">
        <span className="block font-display text-headline-md text-text-primary tabular">
          {lowerBound ? '≥ ' : ''}
          {factor >= 10 ? formatInt(Math.round(factor)) : formatRatio(factor)}×
        </span>
        <span className="text-body-sm text-text-muted">
          {faster ? 'más rápido el nuestro' : 'más rápido el de la comunidad'}
        </span>
      </p>
    </div>
  )
}

function Metric({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-label-sm uppercase text-text-muted">{label}</dt>
      <dd className="truncate font-display text-label-lg text-text-primary tabular min-[360px]:text-headline-sm">{children}</dd>
    </div>
  )
}
