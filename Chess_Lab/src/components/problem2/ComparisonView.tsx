import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  isOptimal,
  type Algorithm,
  type ColoringResult,
} from '../../lib/graphColoring'
import { ColorBoard } from '../board/ColorBoard'
import { ColorLegend } from './ColorLegend'

type ComparisonViewProps = {
  n: number
  results: Partial<Record<Algorithm, ColoringResult>>
  running: Algorithm[]
}

/** Los tres algoritmos con los mismos parámetros: tableros y tabla resumen. */
export function ComparisonView({ n, results, running }: ComparisonViewProps) {
  const done = ALGORITHMS.flatMap((id) => results[id] ?? [])
  const fewest = done.length > 0 ? Math.min(...done.map((r) => r.numColores)) : null
  // La leyenda común sale de la solución que más colores usa.
  const widest = done.reduce<ColoringResult | null>((a, b) => (!a || b.numColores > a.numColores ? b : a), null)

  const rows: { label: string; cell: (result: ColoringResult) => ReactNode }[] = [
    {
      label: 'Colores usados',
      cell: (r) => (
        <strong className={cn('font-display text-headline-sm', r.numColores === fewest ? 'text-primary' : 'text-text-primary')}>
          {r.numColores}
          {isOptimal(r) && <span className="block text-body-sm">óptimo</span>}
        </strong>
      ),
    },
    { label: 'Cota inferior LB', cell: (r) => r.cotaInferior ?? '—' },
    { label: 'Tiempo', cell: (r) => formatMs(r.tiempoMs) },
    { label: 'Nodos explorados', cell: (r) => formatInt(r.pasos) },
    { label: 'Demostración', cell: (r) => <Code value={r.demostracion} /> },
    { label: 'Alcance', cell: (r) => <Code value={r.alcance ?? '—'} /> },
    { label: 'Validador', cell: (r) => (r.verificacion.valida ? 'Válida' : <span className="text-error">Inválida</span>) },
  ]

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {ALGORITHMS.map((id) => {
          const result = results[id]
          const name = ALGORITHM_INFO[id].name
          return (
            <li key={id} className="mx-auto flex w-full max-w-md flex-col gap-1.5 sm:max-w-none">
              <h3 className="flex flex-wrap items-baseline justify-between gap-x-2 text-label-lg text-text-primary">
                {name}
                <span className="font-body text-body-sm text-text-muted">
                  {result ? `${result.numColores} colores` : pendingText(id, running)}
                </span>
              </h3>
              <ColorBoard
                n={n}
                colores={result?.colores ?? null}
                queens={id === 'n_reinas'}
                label={result ? `Coloración de ${name} en ${n}×${n}` : `${name}: sin solución todavía`}
                className="p-1 sm:p-1"
              />
            </li>
          )
        })}
      </ul>

      {widest && <ColorLegend colores={widest.colores} counted={false} />}

      <div className="overflow-x-auto rounded-lg bg-surface-container">
        <table className="w-full min-w-[30rem] text-body-sm text-on-surface tabular">
          <caption className="sr-only">Resumen de los tres algoritmos</caption>
          <thead>
            <tr className="border-b border-surface-card-hover">
              <th scope="col" className="p-2 text-left text-label-sm uppercase text-text-muted">
                Medida
              </th>
              {ALGORITHMS.map((id) => (
                <th key={id} scope="col" className="p-2 text-center text-label-md text-text-primary">
                  {ALGORITHM_INFO[id].name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-surface-card-hover last:border-0">
                <th scope="row" className="p-2 text-left font-normal text-text-muted">
                  {row.label}
                </th>
                {ALGORITHMS.map((id) => {
                  const result = results[id]
                  return (
                    <td key={id} className="p-2 text-center">
                      {result ? row.cell(result) : <span className="text-text-muted">…</span>}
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

function pendingText(id: Algorithm, running: Algorithm[]): string {
  if (!running.includes(id)) return 'sin resultado'
  return running[0] === id ? 'calculando…' : 'en cola…'
}

function Code({ value }: { value: string }) {
  return <span className="font-mono text-[11px]">{value}</span>
}
