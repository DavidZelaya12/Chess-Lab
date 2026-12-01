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

type SolverPanelProps = {
  total: number
  status: SolverStatus
  running: Algorithm[]
  elapsedMs: number
  graph: GraphStats | null
  results: Partial<Record<Algorithm, Resultado>>
  /** Solución que se ve en el tablero (o null si se ve el del usuario). */
  shown: Algorithm | null
  onRun: (mode: SolveMode) => void
  onCancel: () => void
  onShow: (algorithm: Algorithm) => void
}

/** Ejecución y comparación en formato compacto: una fila por algoritmo. */
export function SolverPanel({
  total,
  status,
  running,
  elapsedMs,
  graph,
  results,
  shown,
  onRun,
  onCancel,
  onShow,
}: SolverPanelProps) {
  const busy = status === 'running'
  const { comunidad, nuestro } = results

  return (
    <section aria-labelledby="solver-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="solver-title" className="font-display text-label-lg text-text-primary">
          Resolver
        </h2>
        {graph && (
          <span
            className="text-body-sm text-text-muted tabular"
            title={`Grafo construido en ${formatMs(graph.construccionMs)}`}
          >
            {formatInt(graph.nodos)} nodos · {formatInt(graph.aristas)} aristas
          </span>
        )}
      </div>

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
        <div className="flex flex-col gap-1.5">
          <Button icon="play_arrow" disabled={total === 0} onClick={() => onRun('ambos')} className="w-full">
            Resolver con ambos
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

      <ul className="flex flex-col gap-1.5">
        {ALGORITHMS.map((id) => {
          const info = ALGORITHM_INFO[id]
          const result = results[id]
          const pending = running.includes(id)
          const active = shown === id
          return (
            <li
              key={id}
              className={cn(
                'flex flex-col gap-1 rounded-lg border-2 p-2.5',
                active ? 'border-primary-container bg-primary-container/10' : 'border-transparent bg-surface-container',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 truncate font-display text-label-lg text-text-primary" title={info.detail}>
                  {info.name}
                </p>
                {result ? (
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onShow(id)}
                    className="flex min-h-9 shrink-0 items-center gap-1 rounded-md px-2 text-label-md text-primary hover:bg-surface-card-hover"
                  >
                    <Icon name="visibility" className="text-[18px]" />
                    {active ? 'En el tablero' : 'Ver'}
                  </button>
                ) : (
                  !busy && (
                    <button
                      type="button"
                      disabled={total === 0}
                      onClick={() => onRun(id)}
                      className="flex min-h-9 shrink-0 items-center gap-1 rounded-md px-2 text-label-md text-on-surface-variant hover:bg-surface-card-hover hover:text-text-primary disabled:opacity-40"
                    >
                      <Icon name="play_arrow" className="text-[18px]" />
                      Solo este
                    </button>
                  )
                )}
              </div>
              {result ? (
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 text-body-sm text-text-muted tabular">
                  <span>
                    <strong className="font-display text-headline-sm text-text-primary">
                      {result.colocadas.length}
                    </strong>
                    /{total} piezas
                  </span>
                  <span>
                    <strong className="text-on-surface">{formatMs(result.tiempoMs)}</strong>
                  </span>
                  <span title={`${formatInt(result.pasos)} llamadas`}>{formatCount(result.pasos)} llamadas</span>
                </p>
              ) : (
                <p className="text-body-sm text-text-muted">
                  {pending ? (running[0] === id ? 'Calculando…' : 'En cola…') : info.detail}
                </p>
              )}
              {result && !result.completo && (
                <p className="flex items-start gap-1.5 text-body-sm text-error">
                  <Icon name="timer_off" className="text-[16px]" />
                  Se detuvo a los {EXACT_LIMIT_MS / 1000} s: mejor solución encontrada, sin garantía de óptimo.
                </p>
              )}
            </li>
          )
        })}
      </ul>

      {comunidad && nuestro && <Comparison comunidad={comunidad} nuestro={nuestro} />}
    </section>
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
    verdict = theirs === ours ? `Coinciden: ${ours} piezas.` : `No coinciden (${theirs} contra ${ours}).`
  } else if (ours !== theirs) {
    verdict = `Uno no terminó (nuestro ${ours}, comunidad ${theirs}).`
  } else {
    verdict = `Ambos llegan a ${ours}, pero uno no terminó.`
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border-l-4 border-primary-container bg-surface-container-lowest p-2.5">
      <div className="min-w-0">
        <p className="font-display text-label-lg text-text-primary">Comunidad vs. nuestro</p>
        <p className={cn('text-body-sm', both && theirs !== ours ? 'text-error' : 'text-text-muted')}>{verdict}</p>
      </div>
      <p className="shrink-0 text-right">
        <span className="block font-display text-headline-md text-text-primary tabular">
          {lowerBound ? '≥ ' : ''}
          {factor >= 10 ? formatInt(Math.round(factor)) : formatRatio(factor)}×
        </span>
        <span className="text-body-sm text-text-muted">{faster ? 'más rápido el nuestro' : 'más rápido el de la comunidad'}</span>
      </p>
    </div>
  )
}
