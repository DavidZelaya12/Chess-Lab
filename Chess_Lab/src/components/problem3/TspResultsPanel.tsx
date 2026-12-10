import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHM_INFO,
  type Algorithm,
  type TspSolverResult,
} from '../../lib/tsp'
import {
  nombre_casilla,
  LIMITE_EJECUCION_MS,
} from '../../../../algoritmos/tsp/tsp'
import { Icon } from '../ui/Icon'

type TspResultsPanelProps = {
  algorithm: Algorithm
  result: TspSolverResult | undefined
  pending: boolean
  tamanoTablero: number
}

/** Estadísticas y validación del recorrido obtenido por un algoritmo TSP. */
export function TspResultsPanel({
  algorithm,
  result,
  pending,
  tamanoTablero,
}: TspResultsPanelProps) {
  const limiteSegundos = LIMITE_EJECUCION_MS / 1000

  return (
    <section
      aria-labelledby={`tsp-results-${algorithm}`}
      className="flex flex-col gap-3 rounded-xl bg-surface-card p-3"
    >
      <h2
        id={`tsp-results-${algorithm}`}
        className="font-display text-label-lg text-text-primary"
      >
        Resultado · {ALGORITHM_INFO[algorithm].name}
      </h2>

      {!result ? (
        <p className="text-body-sm text-text-muted">
          {pending
            ? 'Calculando recorrido...'
            : 'Ejecuta el algoritmo para visualizar sus resultados.'}
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-1.5">
            <Stat
              label="Distancia total"
              value={formatInt(result.distancia)}
              note="distancia Manhattan"
            />

            <Stat
              label="Tiempo de ejecución"
              value={formatMs(result.tiempoMs)}
            />

            <Stat
              label="Pasos registrados"
              value={formatInt(result.pasos)}
              note="llamadas recursivas"
            />

            {algorithm === 'comunidad' && (
              <Stat
                label="Ramas descartadas"
                value={formatInt(result.podas ?? 0)}
                note="mediante cota MST"
              />
            )}
          </dl>

          {/* Ruta encontrada */}
          <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container p-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-label-sm uppercase text-text-muted">
                Recorrido encontrado
              </h3>

              <span className="font-mono text-body-sm text-primary">
                {Math.max(0, result.ruta.length - 2)} destinos
              </span>
            </div>

            <p className="break-words font-mono text-body-sm leading-relaxed text-text-primary">
              {result.ruta
                .map((casilla) =>
                  nombre_casilla(casilla, tamanoTablero).toUpperCase(),
                )
                .join(' → ')}
            </p>

            <p className="text-body-sm text-text-muted">
              El recorrido comienza y termina en la misma casilla.
            </p>
          </div>

          {/* Estado de la solución */}
          <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container p-2.5">
            <h3 className="text-label-sm uppercase text-text-muted">
              Estado de la solución
            </h3>

            <div className="flex items-center gap-1.5">
              <Icon
                name={
                  result.pospuesta
                    ? 'schedule'
                    : result.completo
                      ? 'verified'
                      : 'warning'
                }
                filled
                className={cn(
                  'text-[19px]',
                  result.pospuesta
                    ? 'text-error'
                    : result.completo
                      ? 'text-primary'
                      : 'text-error',
                )}
              />

              <span className="text-body-sm text-on-surface">
                {result.pospuesta
                  ? `POSPUESTA: alcanzó el límite de ${limiteSegundos} segundos.`
                  : result.completo
                    ? 'Búsqueda completada: óptimo demostrado.'
                    : 'Búsqueda incompleta: no se ha demostrado el óptimo.'}
              </span>
            </div>

            {result.pospuesta && (
              <p className="text-body-sm text-text-muted">
                Se conserva el recorrido encontrado, pero no se garantiza
                que sea la solución óptima. La ejecución se detuvo para
                respetar el límite de tiempo.
              </p>
            )}
          </div>

          <Validation result={result} />
        </>
      )}
    </section>
  )
}

function Stat({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg bg-surface-container p-2.5">
      <dt className="text-label-sm uppercase text-text-muted">
        {label}
      </dt>

      <dd className="flex flex-col">
        <span className="font-display text-headline-sm text-text-primary tabular">
          {value}
        </span>

        {note && (
          <span className="text-body-sm text-text-muted">
            {note}
          </span>
        )}
      </dd>
    </div>
  )
}

function Validation({ result }: { result: TspSolverResult }) {
  const { valida, errores } = result.verificacion

  return (
    <div className="flex flex-col gap-1.5">
      <p
        role="status"
        className="flex items-start gap-1.5 text-body-sm text-on-surface"
      >
        <Icon
          name={valida ? 'verified' : 'error'}
          filled
          className={cn(
            'text-[18px]',
            valida ? 'text-primary' : 'text-error',
          )}
        />

        {valida
          ? 'Validador: ruta válida, todos los destinos se visitan una sola vez y se regresa al inicio.'
          : 'Validador: se encontraron errores en el recorrido.'}
      </p>

      {!valida && (
        <ul className="list-disc pl-6 text-body-sm text-error">
          {errores.map((error, index) => (
            <li key={`${index}-${error}`}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
