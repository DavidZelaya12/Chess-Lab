import type { ReactNode } from 'react'

import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  type Algorithm,
  type TspSolverResult,
} from '../../lib/tsp'
import { LIMITE_EJECUCION_MS } from '../../../../algoritmos/tsp/tsp'
import { TspDynamicBoard } from './TspDynamicBoard'

type TspComparisonViewProps = {
  inicio: number
  destinos: number[]
  results: Partial<Record<Algorithm, TspSolverResult>>
  running: Algorithm[]
  onSquareClick?: (casilla: number) => void
  tamanoTablero: number
}

/** Muestra los recorridos y compara los resultados de ambos algoritmos TSP. */
export function TspComparisonView({
  inicio,
  destinos,
  results,
  running,
  onSquareClick,
  tamanoTablero,
}: TspComparisonViewProps) {
  const comunidad = results.comunidad
  const nuestro = results.nuestro

  const coinciden =
    comunidad !== undefined &&
    nuestro !== undefined &&
    comunidad.completo &&
    nuestro.completo &&
    comunidad.distancia === nuestro.distancia

  const noCoinciden =
    comunidad !== undefined &&
    nuestro !== undefined &&
    comunidad.completo &&
    nuestro.completo &&
    comunidad.distancia !== nuestro.distancia

  const hayPospuestas =
    comunidad?.pospuesta === true ||
    nuestro?.pospuesta === true

  const limiteSegundos = LIMITE_EJECUCION_MS / 1000

  const rows: {
    label: string
    cell: (result: TspSolverResult, algorithm: Algorithm) => ReactNode
  }[] = [
    {
      label: 'Distancia total',
      cell: (result) => (
        <strong className="font-display text-label-lg text-text-primary">
          {formatInt(result.distancia)}
        </strong>
      ),
    },
    {
      label: 'Tiempo de ejecución',
      cell: (result) => formatMs(result.tiempoMs),
    },
    {
      label: 'Pasos registrados',
      cell: (result) => formatInt(result.pasos),
    },
    {
      label: 'Ramas podadas (MST)',
      cell: (result, algorithm) =>
        algorithm === 'comunidad'
          ? formatInt(result.podas ?? 0)
          : '—',
    },
    {
      label: 'Estado de búsqueda',
      cell: (result) => (
        <span
          className={
            result.pospuesta
              ? 'text-error'
              : result.completo
                ? 'text-primary'
                : 'text-text-muted'
          }
        >
          {result.pospuesta
            ? 'POSPUESTA'
            : result.completo
              ? 'Óptimo demostrado'
              : 'Búsqueda incompleta'}
        </span>
      ),
    },
    {
      label: 'Validador',
      cell: (result) =>
        result.verificacion.valida ? (
          'Válida'
        ) : (
          <span className="text-error">Inválida</span>
        ),
    },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Tableros con los recorridos de cada algoritmo. */}
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ALGORITHMS.map((algorithm) => {
          const result = results[algorithm]
          const name = ALGORITHM_INFO[algorithm].name

          return (
            <li
              key={algorithm}
              className="mx-auto flex w-full max-w-md flex-col gap-1.5 sm:max-w-none"
            >
              <h3 className="flex flex-wrap items-baseline justify-between gap-x-2 text-label-lg text-text-primary">
                {name}

                <span className="font-body text-body-sm text-text-muted">
                  {result
                    ? `${formatInt(result.distancia)} unidades`
                    : pendingText(algorithm, running)}
                </span>
              </h3>

              <TspDynamicBoard
                inicio={inicio}
                destinos={destinos}
                ruta={result?.ruta}
                tamanoTablero={tamanoTablero}
                label={
                  result
                    ? `Recorrido de ${name}`
                    : `Tablero de ${name}, esperando resultado`
                }
                onSquareClick={onSquareClick}
                className="mx-auto w-full p-1"
              />

              {result && (
                <p
                  className={cn(
                    'text-body-sm',
                    result.pospuesta
                      ? 'text-error'
                      : 'text-text-muted',
                  )}
                >
                  {result.pospuesta
                    ? `POSPUESTA: alcanzó el límite de ${limiteSegundos} segundos. La ruta es válida, pero no se demostró el óptimo.`
                    : result.completo
                      ? 'Recorrido completo: se demostró la distancia óptima.'
                      : 'El recorrido no demuestra todavía el óptimo.'}
                </p>
              )}
            </li>
          )
        })}
      </ul>

      <p className="text-body-sm text-text-muted">
        La línea se traza desde I (inicio) hasta el último destino. Los números
        indican el orden de visita de cada algoritmo.
      </p>

      <p className="text-body-sm text-text-muted">
        Ambos algoritmos utilizan Backtracking. La comunidad incorpora
        Ramificación y Poda mediante MST, mientras que nuestro algoritmo
        explora exhaustivamente las permutaciones. Los contadores de pasos
        representan operaciones diferentes y no son directamente equivalentes.
      </p>

      {comunidad && nuestro && (
        <p
          role="status"
          className={cn(
            'rounded-lg bg-surface-container p-2.5 text-body-sm',
            coinciden
              ? 'text-primary'
              : noCoinciden
                ? 'text-error'
                : 'text-text-primary',
          )}
        >
          {coinciden
            ? `Coincidencia: ambos algoritmos encontraron la misma distancia óptima (${formatInt(comunidad.distancia)} unidades).`
            : noCoinciden
              ? 'Los algoritmos completaron la búsqueda, pero sus distancias no coinciden. Se debe revisar la implementación.'
              : hayPospuestas
                ? `Comparación parcial: uno o ambos algoritmos alcanzaron el límite de ${limiteSegundos} segundos. Sus recorridos son válidos, pero no se demostró el óptimo.`
                : 'Al menos uno de los algoritmos no ha demostrado el óptimo.'}
        </p>
      )}

      {/* Tabla de comparación. */}
      <div className="overflow-x-auto rounded-lg bg-surface-container">
        <table className="w-full min-w-[30rem] text-body-sm text-on-surface tabular">
          <caption className="sr-only">
            Comparación de Backtracking exhaustivo y Backtracking con Ramificación y Poda.
          </caption>

          <thead>
            <tr className="border-b border-surface-card-hover">
              <th
                scope="col"
                className="p-2 text-left text-label-sm uppercase text-text-muted"
              >
                Medida
              </th>

              {ALGORITHMS.map((algorithm) => (
                <th
                  key={algorithm}
                  scope="col"
                  className="p-2 text-center text-label-md text-text-primary"
                >
                  {ALGORITHM_INFO[algorithm].name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-surface-card-hover last:border-0"
              >
                <th
                  scope="row"
                  className="p-2 text-left font-normal text-text-muted"
                >
                  {row.label}
                </th>

                {ALGORITHMS.map((algorithm) => {
                  const result = results[algorithm]

                  return (
                    <td key={algorithm} className="p-2 text-center">
                      {result ? (
                        row.cell(result, algorithm)
                      ) : (
                        <span className="text-text-muted">…</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Estado visible mientras se reciben los resultados del Web Worker. */
function pendingText(algorithm: Algorithm, running: Algorithm[]): string {
  if (!running.includes(algorithm)) return 'Sin resultado'
  return running[0] === algorithm ? 'Calculando…' : 'En cola…'
}
