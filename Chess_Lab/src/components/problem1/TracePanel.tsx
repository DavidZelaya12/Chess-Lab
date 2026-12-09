import { formatInt } from '../../lib/format'
import { cn } from '../../lib/cn'
import type { TraceFrame } from '../../lib/backtrackingTrace'
import { TRACE_SPEEDS, type TraceSpeed } from '../../lib/useTracePlayer'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

type TracePanelProps = {
  active: boolean
  frame: TraceFrame | null
  playing: boolean
  done: boolean
  canGoBack: boolean
  speed: TraceSpeed
  disabled: boolean
  onStart: () => void
  onToggle: () => void
  onNext: () => void
  onPrevious: () => void
  onStop: () => void
  onSpeed: (speed: TraceSpeed) => void
}

/** Controles del paso a paso de nuestro algoritmo (backtracking con poda). */
export function TracePanel({
  active,
  frame,
  playing,
  done,
  canGoBack,
  speed,
  disabled,
  onStart,
  onToggle,
  onNext,
  onPrevious,
  onStop,
  onSpeed,
}: TracePanelProps) {
  const finished = done && frame?.evento.tipo === 'fin'

  return (
    <section aria-labelledby="trace-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <div className="flex items-center justify-between gap-2">
        <h2 id="trace-title" className="font-display text-label-lg text-text-primary">
          Paso a paso
        </h2>
        <span className="text-body-sm text-text-muted">Nuestro algoritmo</span>
      </div>

      {!active ? (
        <>
          <p className="text-body-sm text-text-muted">
            Mira cómo busca: recorre el tablero casilla por casilla, prueba cada pieza o la deja vacía y poda las ramas que no pueden mejorar.
          </p>
          <Button variant="secondary" icon="slow_motion_video" disabled={disabled} onClick={onStart} className="w-full">
            Ver cómo busca
          </Button>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1">
              <Control icon="skip_previous" label="Paso anterior" disabled={!canGoBack} onClick={onPrevious} />
              <button
                type="button"
                aria-label={playing ? 'Pausar' : 'Reproducir'}
                title={playing ? 'Pausar' : 'Reproducir'}
                disabled={finished}
                onClick={onToggle}
                className="flex size-12 items-center justify-center rounded-full bg-primary-container text-text-primary shadow-[0_3px_0_var(--color-primary-shadow)] enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:shadow-none disabled:opacity-40"
              >
                <Icon name={playing ? 'pause' : 'play_arrow'} filled className="text-[26px]" />
              </button>
              <Control icon="skip_next" label="Paso siguiente" disabled={finished} onClick={onNext} />
            </div>
            <Control icon="close" label="Salir del paso a paso" disabled={false} onClick={onStop} />
          </div>

          <div
            role="radiogroup"
            aria-label="Velocidad"
            className="grid grid-cols-5 gap-1 rounded-lg bg-surface-container-lowest p-1"
          >
            {TRACE_SPEEDS.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={speed === option}
                onClick={() => onSpeed(option)}
                className={cn(
                  'min-h-9 rounded-md text-label-md tabular',
                  speed === option
                    ? 'bg-primary-container text-text-primary'
                    : 'text-on-surface-variant hover:bg-surface-card-hover hover:text-text-primary',
                )}
              >
                {option === 'max' ? 'Máx.' : `${option}/s`}
              </button>
            ))}
          </div>

          {frame && (
            <dl className="grid grid-cols-3 gap-1.5 text-center">
              <Stat label="Llamadas" value={formatInt(frame.pasos)} />
              <Stat label="Colocadas" value={formatInt(frame.actual.length)} />
              <Stat label="Mejor" value={formatInt(frame.mejor.length)} accent />
            </dl>
          )}
        </>
      )}
    </section>
  )
}

function Control({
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
      <Icon name={icon} className="text-[24px]" />
    </button>
  )
}

function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg bg-surface-container px-1 py-1.5">
      <dt className="text-body-sm text-text-muted">{label}</dt>
      <dd className={cn('font-display text-headline-sm tabular', accent ? 'text-primary' : 'text-text-primary')}>
        {value}
      </dd>
    </div>
  )
}
