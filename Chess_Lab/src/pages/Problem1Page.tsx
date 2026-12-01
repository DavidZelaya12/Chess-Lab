import { useState } from 'react'
import { Link } from 'react-router-dom'
import { LabBoard, type LabCell } from '../components/board/LabBoard'
import { ConfigPanel } from '../components/problem1/ConfigPanel'
import { Panel, Segmented } from '../components/problem1/Panel'
import { SolverPanel } from '../components/problem1/SolverPanel'
import { VerificationPanel } from '../components/problem1/VerificationPanel'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import type { Problem } from '../data/types'
import { PIECE_IMAGES } from '../lib/chess'
import {
  ALGORITHMS,
  ALGORITHM_INFO,
  DEFAULT_COUNTS,
  EXACT_LIMIT_MS,
  MAX_PER_TYPE,
  MAX_TOTAL,
  PIECE_INFO,
  PIECE_TYPES,
  bestResult,
  buildPieces,
  configKey,
  firstIndexByType,
  nombre_casilla,
  remapSquare,
  totalPieces,
  verificar,
  type Algorithm,
  type Colocacion,
  type ManualPiece,
  type PieceCounts,
  type SolveMode,
  type TipoPieza,
} from '../lib/independentSet'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useIndependentSetSolver } from '../lib/useIndependentSetSolver'
import { useSessionState } from '../lib/useSessionState'

type Config = { n: number; counts: PieceCounts }
type View = 'tablero' | Algorithm

const DEFAULT_CONFIG: Config = { n: 8, counts: DEFAULT_COUNTS }

export function Problem1Page({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  const [config, setConfig] = useSessionState<Config>('cal:p1:config', DEFAULT_CONFIG)
  const [manual, setManual] = useSessionState<ManualPiece[]>('cal:p1:manual', [])
  const [brush, setBrush] = useState<TipoPieza>('reina')
  const [view, setView] = useState<View>('tablero')
  const [notice, setNotice] = useState('')
  const solver = useIndependentSetSolver()

  const { n, counts } = config
  const total = totalPieces(counts)
  const firstIndex = firstIndexByType(counts)
  const busy = solver.status === 'running'

  // Los resultados solo valen para la configuración con la que se calcularon.
  const key = configKey(n, counts)
  const results = solver.key === key ? solver.results : {}
  const activeView: View = view !== 'tablero' && results[view] ? view : 'tablero'

  // Colocación manual → piezas numeradas (la 2.ª reina colocada es “Reina 2”).
  const used: Record<TipoPieza, number> = { reina: 0, torre: 0, alfil: 0, caballo: 0, rey: 0 }
  const placements: Colocacion[] = manual.map(({ tipo, casilla }) => ({
    pieza: firstIndex[tipo] + used[tipo]++,
    tipo,
    casilla,
  }))
  const remaining = (tipo: TipoPieza) => counts[tipo] - used[tipo]
  const verification = verificar(placements, n)
  const conflictSquares = new Set(
    verification.conflictos.flatMap(([a, b]) => [placements[a].casilla, placements[b].casilla]),
  )

  const describe = (placement: Colocacion) =>
    `${PIECE_INFO[placement.tipo].singular} ${placement.pieza - firstIndex[placement.tipo] + 1} (${nombre_casilla(placement.casilla, n)})`

  const shown = activeView === 'tablero' ? placements : (results[activeView]?.colocadas ?? [])
  const byCasilla = new Map(shown.map((placement) => [placement.casilla, placement]))
  const cells: LabCell[] = Array.from({ length: n * n }, (_, square) => {
    const placement = byCasilla.get(square)
    const conflict = activeView === 'tablero' && conflictSquares.has(square)
    return {
      piece: placement && PIECE_INFO[placement.tipo].code,
      conflict,
      description: [
        nombre_casilla(square, n),
        placement && describe(placement).replace(/ \(.*\)$/, '').toLowerCase(),
        conflict && 'en conflicto',
      ]
        .filter(Boolean)
        .join(', '),
    }
  })

  // ── Acciones ──────────────────────────────────────────────────────────────
  const handleSquare = (square: number) => {
    if (manual.some((p) => p.casilla === square)) {
      setManual((m) => m.filter((p) => p.casilla !== square))
      setNotice('')
      return
    }
    if (remaining(brush) <= 0) {
      setNotice(
        `No quedan ${PIECE_INFO[brush].plural.toLowerCase()} en el set. Añade más en la configuración o elige otra pieza.`,
      )
      return
    }
    setManual((m) => [...m, { tipo: brush, casilla: square }])
    setNotice('')
  }

  const changeSize = (next: number) => {
    const remap = (square: number) => remapSquare(square, n, next)
    setConfig((c) => ({ ...c, n: next }))
    setManual((m) =>
      m.flatMap((p) => {
        const casilla = remap(p.casilla)
        return casilla === null ? [] : [{ ...p, casilla }]
      }),
    )
    setNotice('')
  }

  const trimManual = (nextCounts: PieceCounts) => {
    setManual((m) => {
      const kept: Record<TipoPieza, number> = { reina: 0, torre: 0, alfil: 0, caballo: 0, rey: 0 }
      return m.filter((p) => kept[p.tipo]++ < nextCounts[p.tipo])
    })
  }

  const changeCounts = (nextCounts: PieceCounts) => {
    setConfig((c) => ({ ...c, counts: nextCounts }))
    trimManual(nextCounts)
    setNotice('')
  }

  const changeCount = (tipo: TipoPieza, value: number) => {
    const others = total - counts[tipo]
    const clamped = Math.max(0, Math.min(value, MAX_PER_TYPE, MAX_TOTAL - others))
    changeCounts({ ...counts, [tipo]: clamped })
  }

  const randomSet = () => {
    const size = 10 + Math.floor(Math.random() * 7)
    const next: PieceCounts = { reina: 0, torre: 0, alfil: 0, caballo: 0, rey: 0 }
    for (let i = 0; i < size; i++) {
      const { tipo } = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)]
      if (next[tipo] < MAX_PER_TYPE) next[tipo]++
    }
    changeCounts(next)
  }

  const reset = () => {
    setConfig(DEFAULT_CONFIG)
    setManual([])
    setNotice('')
  }

  const run = (mode: SolveMode) => {
    solver.run(key, {
      n,
      piezas: buildPieces(counts),
      modo: mode,
      limiteMs: EXACT_LIMIT_MS,
    })
    setView(mode === 'ambos' ? 'nuestro' : mode)
  }

  const copyToBoard = (algorithm: Algorithm) => {
    const result = results[algorithm]
    if (!result) return
    setManual(result.colocadas.map(({ tipo, casilla }) => ({ tipo, casilla })))
    setView('tablero')
    setNotice('Solución copiada a tu tablero: ya puedes modificarla.')
  }

  const shownResult = activeView === 'tablero' ? null : results[activeView]
  const best = bestResult(results)
  const optimum = best?.garantizado ? best.piezas : null

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      <header className="flex flex-col gap-2">
        <nav aria-label="Ruta de navegación">
          <ol className="flex flex-wrap items-center gap-x-1.5 text-label-md">
            <li>
              <Link to="/retos" className="font-display text-primary hover:underline">
                Retos
              </Link>
            </li>
            <li aria-hidden="true" className="text-text-muted">
              /
            </li>
            <li className="text-on-surface-variant">Conjunto independiente máximo</li>
          </ol>
        </nav>
        <h1 className="text-headline-lg-mobile text-text-primary sm:text-headline-xl-mobile lg:text-headline-xl">
          {problem.name}: máximo de piezas sin ataques
        </h1>
        <p className="max-w-3xl text-body-lg font-medium text-text-muted">
          Dado un tablero y un set de piezas, ¿cuántas se pueden colocar sin que ninguna ataque a
          otra? Compara el algoritmo de la comunidad con el nuestro y prueba tu propia colocación.
        </p>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Tablero */}
        <div className="flex min-w-0 flex-col gap-4 rounded-xl bg-surface-card p-3 sm:p-4 md:p-5 lg:sticky lg:top-22 lg:col-span-7">
          <h2 className="sr-only">Tablero</h2>
          <Segmented<View>
            label="Qué mostrar en el tablero"
            value={activeView}
            onChange={setView}
            options={[
              { value: 'tablero', label: <><Icon name="edit" className="text-[18px]" />Tu tablero</> },
              ...ALGORITHMS.map((id) => ({
                value: id,
                disabled: !results[id],
                title: results[id] ? undefined : `Ejecuta ${ALGORITHM_INFO[id].name.toLowerCase()} para ver su solución`,
                label: `${ALGORITHM_INFO[id].name}${results[id] ? ` · ${results[id].colocadas.length}` : ''}`,
              })),
            ]}
          />

          {activeView === 'tablero' && (
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-1.5 text-label-md text-on-surface-variant">
                <Icon name="touch_app" className="text-[18px] text-primary" />
                Elige una pieza y pulsa una casilla para colocarla o quitarla.
              </p>
              <div role="group" aria-label="Pieza a colocar" className="grid grid-cols-5 gap-1.5">
                {PIECE_TYPES.map(({ tipo, code, singular }) => {
                  const left = remaining(tipo)
                  const active = brush === tipo
                  return (
                    <button
                      key={tipo}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${singular}: quedan ${left}`}
                      onClick={() => setBrush(tipo)}
                      className={`relative flex min-h-12 flex-col items-center justify-center rounded-lg border-2 py-1 transition-colors ${
                        active
                          ? 'border-primary-container bg-primary-container/20'
                          : 'border-transparent bg-surface-container hover:bg-surface-card-hover'
                      } ${left === 0 ? 'opacity-50' : ''}`}
                    >
                      <img src={PIECE_IMAGES[code]} alt="" className="size-8 sm:size-9" />
                      <span className="text-label-sm text-on-surface-variant tabular">×{left}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <LabBoard
            n={n}
            cells={cells}
            label={
              activeView === 'tablero'
                ? `Tu tablero ${n}×${n}. Pulsa una casilla para colocar o quitar una pieza.`
                : `Solución del ${ALGORITHM_INFO[activeView].name.toLowerCase()} en un tablero ${n}×${n}`
            }
            onSquareClick={activeView === 'tablero' && !busy ? handleSquare : undefined}
          />

          {notice && (
            <p role="status" className="flex items-start gap-2 rounded-lg bg-surface-container p-3 text-body-sm text-on-surface">
              <Icon name="info" className="text-[18px] text-primary" />
              {notice}
            </p>
          )}

          {activeView === 'tablero' ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-body-sm text-text-muted">
                {manual.length} de {total} {total === 1 ? 'pieza colocada' : 'piezas colocadas'}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  icon="delete_sweep"
                  disabled={manual.length === 0 || busy}
                  onClick={() => setManual([])}
                  className="min-h-10 px-3 py-1.5"
                >
                  Vaciar
                </Button>
              </div>
            </div>
          ) : (
            shownResult && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-body-md text-on-surface">
                    <strong className="text-text-primary">
                      {shownResult.colocadas.length} de {total}
                    </strong>{' '}
                    piezas · {ALGORITHM_INFO[activeView].name.toLowerCase()}
                  </p>
                  <Button
                    variant="secondary"
                    icon="content_copy"
                    disabled={busy}
                    onClick={() => copyToBoard(activeView)}
                    className="min-h-10 px-3 py-1.5"
                  >
                    Copiar a mi tablero
                  </Button>
                </div>
                <ul aria-label="Posiciones" className="flex flex-wrap gap-1.5">
                  {shownResult.colocadas.map((placement) => (
                    <li
                      key={placement.pieza}
                      className="rounded bg-surface-container px-2 py-1 font-mono text-body-sm text-on-surface"
                    >
                      {describe(placement)}
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>

        {/* Paneles */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
          <SolverPanel
            total={total}
            status={solver.key === key || solver.status === 'running' ? solver.status : 'idle'}
            running={solver.running}
            elapsedMs={solver.elapsedMs}
            graph={solver.key === key ? solver.graph : null}
            results={results}
            onRun={run}
            onCancel={solver.cancel}
            onShow={setView}
          />
          <VerificationPanel
            placements={placements}
            verification={verification}
            total={total}
            optimum={optimum}
            describe={describe}
          />
          <ConfigPanel
            n={n}
            counts={counts}
            total={total}
            placedCount={manual.length}
            disabled={busy}
            onSizeChange={changeSize}
            onCountChange={changeCount}
            onRandom={randomSet}
            onReset={reset}
          />
          <Panel title="Modelo" titleId="model-title" icon="schema">
            <ul className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
              <li>
                <strong className="text-text-primary">Nodo:</strong> cada par (pieza, casilla), p. ej.
                “reina 2 en e4”.
              </li>
              <li>
                <strong className="text-text-primary">Arista:</strong> dos nodos no pueden coexistir
                (misma pieza, misma casilla o una ataca a la otra, en ambas direcciones).
              </li>
              <li>
                <strong className="text-text-primary">Simetría:</strong> entre piezas iguales, la de
                menor número va en la casilla menor. No cambia el máximo y evita repetir la misma
                colocación en otro orden.
              </li>
              <li>
                <strong className="text-text-primary">Simplificación:</strong> se ignora la línea de
                visión; cada pieza ataca todo su patrón aunque haya algo en medio.
              </li>
              <li>
                <strong className="text-text-primary">Solución:</strong> un conjunto independiente del
                grafo; su tamaño es el número de piezas colocadas.
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
