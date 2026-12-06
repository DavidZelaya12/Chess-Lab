import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALCANCE_INFO,
  ALGORITHM_INFO,
  DEMOSTRACION_INFO,
  isOptimal,
  type Algorithm,
  type ColoringResult,
} from '../../lib/graphColoring'
import { Icon } from '../ui/Icon'

type ResultsPanelProps = {
  algorithm: Algorithm
  result: ColoringResult | undefined
  usarClique: boolean
  pending: boolean
}

/** Estadísticas de la solución que se ve en el tablero. */
export function ResultsPanel({ algorithm, result, usarClique, pending }: ResultsPanelProps) {
  return (
    <section aria-labelledby="results-title" className="flex flex-col gap-3 rounded-xl bg-surface-card p-3">
      <h2 id="results-title" className="font-display text-label-lg text-text-primary">
        Resultado · {ALGORITHM_INFO[algorithm].name}
      </h2>

      {!result ? (
        <p className="text-body-sm text-text-muted">
          {pending ? 'Calculando…' : 'Pulsa “Resolver” para ver las estadísticas.'}
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-1.5">
            <Stat label="Colores usados" value={String(result.numColores)} note={isOptimal(result) ? 'óptimo' : undefined} />
            <Stat
              label="Cota inferior LB"
              value={result.cotaInferior === null ? '—' : String(result.cotaInferior)}
              note={
                result.cotaInferior === null ? 'no la calcula' : usarClique ? 'tamaño de la clique' : 'clique desactivada'
              }
            />
            <Stat label="Tiempo" value={formatMs(result.tiempoMs)} />
            <Stat label="Nodos explorados" value={formatInt(result.pasos)} />
          </dl>

          <dl className="flex flex-col gap-1.5">
            <Detail
              label="Demostración"
              code={result.demostracion}
              text={DEMOSTRACION_INFO[result.demostracion]}
            />
            <Detail
              label="Alcance"
              code={result.alcance ?? '—'}
              text={result.alcance ? ALCANCE_INFO[result.alcance] : 'DSATUR no demuestra optimalidad.'}
            />
          </dl>

          <Validation result={result} />
        </>
      )}
    </section>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-surface-container p-2.5">
      <dt className="text-label-sm uppercase text-text-muted">{label}</dt>
      <dd className="flex flex-col">
        <span className="font-display text-headline-sm text-text-primary tabular">{value}</span>
        {note && <span className="text-body-sm text-text-muted">{note}</span>}
      </dd>
    </div>
  )
}

function Detail({ label, code, text }: { label: string; code: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-lg bg-surface-container p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <dt className="text-label-sm uppercase text-text-muted">{label}</dt>
        <dd className="font-mono text-body-sm text-primary">{code}</dd>
      </div>
      <dd className="text-body-sm text-on-surface">{text}</dd>
    </div>
  )
}

/** Resultado del validador: la coloración debe ser propia. */
function Validation({ result }: { result: ColoringResult }) {
  const { valida, conflictos, sinColor } = result.verificacion
  return (
    <p role="status" className="flex items-start gap-1.5 text-body-sm text-on-surface">
      <Icon
        name={valida ? 'verified' : 'error'}
        filled
        className={cn('text-[18px]', valida ? 'text-primary' : 'text-error')}
      />
      {valida
        ? 'Validador: coloración propia, ninguna arista une dos casillas del mismo color.'
        : `Validador: coloración inválida (${conflictos.length} aristas en conflicto, ${sinColor.length} casillas sin color).`}
    </p>
  )
}
