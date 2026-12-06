import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ColorBoard } from '../components/board/ColorBoard'
import { ColorLegend } from '../components/problem2/ColorLegend'
import { ComparisonView } from '../components/problem2/ComparisonView'
import { ControlsPanel } from '../components/problem2/ControlsPanel'
import { ModelDialog } from '../components/problem2/ModelDialog'
import { ResultsPanel } from '../components/problem2/ResultsPanel'
import { Icon } from '../components/ui/Icon'
import type { Problem } from '../data/types'
import { cn } from '../lib/cn'
import {
  ALGORITHM_INFO,
  DEFAULT_CONFIG,
  configKey,
  type Config,
  type SolveMode,
} from '../lib/graphColoring'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useGraphColoringSolver } from '../lib/useGraphColoringSolver'
import { useSessionState } from '../lib/useSessionState'

type View = 'uno' | 'comparar'

export function Problem2Page({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  const [config, setConfig] = useSessionState<Config>('cal:p2:config', DEFAULT_CONFIG)
  const [view, setView] = useState<View>('uno')
  const solver = useGraphColoringSolver()
  const asideRef = useRef<HTMLElement>(null)

  // Al terminar un cálculo, la barra lateral de escritorio baja hasta las estadísticas.
  useEffect(() => {
    const aside = asideRef.current
    if (solver.status !== 'idle' || solver.key === null || !aside) return
    if (aside.scrollHeight > aside.clientHeight) aside.scrollTo({ top: aside.scrollHeight })
  }, [solver.status, solver.key])

  const { n, algoritmo, usarClique } = config
  // Los resultados solo valen para los parámetros con los que se calcularon.
  const key = configKey(config)
  const current = solver.key === key
  const results = current ? solver.results : {}
  const running = current ? solver.running : []
  const result = results[algoritmo]
  const pending = running.includes(algoritmo)
  const name = ALGORITHM_INFO[algoritmo].name

  const change = (changes: Partial<Config>) => {
    setConfig((c) => ({ ...c, ...changes }))
    // Elegir un algoritmo vuelve a la vista de un solo tablero.
    if (changes.algoritmo) setView('uno')
  }

  const run = (mode: SolveMode) => {
    solver.run(key, { n, modo: mode, limiteNodos: config.limiteNodos, usarClique })
    setView(mode === 'comparar' ? 'comparar' : 'uno')
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 md:px-8 lg:h-[calc(100svh-4rem)] lg:min-h-[640px]">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex min-w-0 flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-3">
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
              <li className="text-on-surface-variant">{problem.track}</li>
            </ol>
          </nav>
          <h1 className="text-headline-lg-mobile text-text-primary lg:text-headline-md">
            {problem.name}: coloración del grafo de reinas
          </h1>
        </div>
        <ModelDialog />
      </header>

      <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section
          aria-labelledby="board-title"
          className={cn(
            'flex min-w-0 flex-col gap-2 rounded-xl bg-surface-card p-2 sm:p-3 lg:min-h-0',
            view === 'comparar' && 'lg:overflow-y-auto',
          )}
        >
          <h2 id="board-title" className="sr-only">
            {view === 'comparar' ? 'Comparación' : 'Tablero'}
          </h2>

          {view === 'comparar' ? (
            <ComparisonView n={n} results={results} running={running} />
          ) : (
            <>
              <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">
                <ColorBoard
                  n={n}
                  colores={result?.colores ?? null}
                  queens={algoritmo === 'n_reinas'}
                  label={result ? `Coloración de ${name} en un tablero ${n}×${n}` : `Tablero ${n}×${n} sin colorear`}
                  className="w-full lg:w-[min(100cqw,100cqh)]"
                />
              </div>
              <div className="flex min-h-11 items-center px-1">
                {result ? (
                  <ColorLegend colores={result.colores} />
                ) : (
                  <p role="status" className="flex items-center gap-1.5 text-body-sm text-text-muted">
                    <Icon
                      name={pending ? 'progress_activity' : 'palette'}
                      className={cn('text-[18px] text-primary', pending && 'motion-safe:animate-spin')}
                    />
                    {pending ? `Coloreando con ${name}…` : 'Elige los parámetros y pulsa “Resolver”.'}
                  </p>
                )}
              </div>
            </>
          )}
        </section>

        <aside ref={asideRef} aria-label="Controles" className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
          <ControlsPanel
            config={config}
            status={current || solver.status === 'running' ? solver.status : 'idle'}
            running={solver.running}
            elapsedMs={solver.elapsedMs}
            graph={current ? solver.graph : null}
            onChange={change}
            onRun={run}
            onCancel={solver.cancel}
            onReset={() => {
              setConfig(DEFAULT_CONFIG)
              setView('uno')
            }}
          />

          {view === 'uno' && (
            <ResultsPanel algorithm={algoritmo} result={result} usarClique={usarClique} pending={pending} />
          )}
        </aside>
      </div>
    </div>
  )
}
