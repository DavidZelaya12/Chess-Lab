import { cn } from '../../lib/cn'
import { formatMs } from '../../lib/format'
import {
  ALGORITHM_INFO,
  isOptimal,
  type Algorithm,
  type ColoringResult,
} from '../../lib/graphColoring'
import { Icon } from '../ui/Icon'

type ResultsPanelProps = {
  algorithm: Algorithm
  result: ColoringResult | undefined
  pending: boolean
}

/** Estadísticas de la solución que se ve en el tablero. */
export function ResultsPanel({ algorithm, result, pending }: ResultsPanelProps) {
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
            <Stat label="Colores usados" value={String(result.numColores)} />
            <Stat label="Cota inferior" value={String(result.cotaInferior)} note="tamaño de una clique" />
            <Stat label="Tiempo" value={formatMs(result.tiempoMs)} />
            <Stat
              label="Óptimo demostrado"
              value={isOptimal(result) ? 'Sí' : 'No'}
              note={isOptimal(result) ? 'alcanza la cota' : 'supera la cota'}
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
