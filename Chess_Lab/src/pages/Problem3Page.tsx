import { useState } from 'react'
import { Link } from 'react-router-dom'

import { TspDynamicBoard } from '../components/problem3/TspDynamicBoard'
import { TspComparisonView } from '../components/problem3/TspComparisonView'
import {
  TspControlsPanel,
  type SelectionMode,
} from '../components/problem3/TspControlsPanel'
import { TspModelDialog } from '../components/problem3/TspModelDialog'
import { TspResultsPanel } from '../components/problem3/TspResultsPanel'
import { Icon } from '../components/ui/Icon'

import type { Problem } from '../data/types'
import { configKey, type SolveMode } from '../lib/tsp'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useTspSolver } from '../lib/useTspSolver'
import { useSessionState } from '../lib/useSessionState'

import {
  MAX_DESTINOS,
  MIN_TAMANO_TABLERO,
  MAX_TAMANO_TABLERO,
} from '../../../algoritmos/tsp/tsp'

type TspConfig = {
  inicio: number
  destinos: number[]
  modo: SolveMode
  tamanoTablero: number
}

const DEFAULT_CONFIG: TspConfig = {
  inicio: 0,
  destinos: [],
  modo: 'ambos',
  tamanoTablero: 8,
}

export function Problem3Page({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  const [config, setConfig] = useSessionState<TspConfig>(
    'cal:p3:config',
    DEFAULT_CONFIG,
  )

  const [selectionMode, setSelectionMode] =
    useState<SelectionMode>('destino')

  const [notice, setNotice] = useState('')

  const solver = useTspSolver()

  const { inicio, destinos, modo } = config
  const tamanoTablero = config.tamanoTablero ?? 8

  const key = configKey({
    inicio,
    destinos,
    tamanoTablero,
  })

  const current = solver.key === key

  const results = current ? solver.results : {}
  const running = current ? solver.running : []

  const status = current ? solver.status : 'idle'
  const busy = status === 'running'

  const algorithm = modo === 'ambos' ? null : modo
  const result = algorithm ? results[algorithm] : undefined

  const pending = algorithm ? running.includes(algorithm) : false

  const showComparison =
    modo === 'ambos' &&
    (busy || Object.keys(results).length > 0)

  /** Selección de inicio y destinos. */
  const handleSquare = (casilla: number) => {
    if (busy) return

    if (selectionMode === 'inicio') {
      setConfig((previous) => ({
        ...previous,
        inicio: casilla,
        destinos: previous.destinos.filter(
          (destino) => destino !== casilla,
        ),
      }))

      setNotice('')
      return
    }

    if (casilla === inicio) {
      setNotice(
        'La casilla inicial no puede seleccionarse también como destino.',
      )
      return
    }

    if (destinos.includes(casilla)) {
      setConfig((previous) => ({
        ...previous,
        destinos: previous.destinos.filter(
          (destino) => destino !== casilla,
        ),
      }))

      setNotice('')
      return
    }

    if (destinos.length >= MAX_DESTINOS) {
      setNotice(
        `El máximo permitido es ${MAX_DESTINOS} destinos.`,
      )
      return
    }

    setConfig((previous) => ({
      ...previous,
      destinos: [...previous.destinos, casilla],
    }))

    setNotice('')
  }

  /** Cambiar el tamaño reinicia las casillas para evitar índices inválidos. */
  const handleBoardSizeChange = (tamano: number) => {
    if (busy) return

    if (
      !Number.isInteger(tamano) ||
      tamano < MIN_TAMANO_TABLERO ||
      tamano > MAX_TAMANO_TABLERO
    ) {
      return
    }

    setConfig((previous) => ({
      ...previous,
      tamanoTablero: tamano,
      inicio: 0,
      destinos: [],
    }))

    setSelectionMode('destino')
    setNotice('')
  }

  const changeMode = (next: SolveMode) => {
    setConfig((previous) => ({
      ...previous,
      modo: next,
    }))
  }

  /** Ejecutar el algoritmo seleccionado, incluso con cero destinos. */
  const run = () => {
    if (busy) return

    solver.run(key, {
      instancia: {
        inicio,
        destinos: [...destinos],
        tamanoTablero,
      },
      modo,
    })

    setNotice('')
  }

  const reset = () => {
    setConfig(DEFAULT_CONFIG)
    setSelectionMode('destino')
    setNotice('')
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 md:px-8 lg:h-[calc(100svh-4rem)] lg:min-h-[640px]">

      {/* Encabezado */}
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col gap-0.5 lg:flex-row lg:items-baseline lg:gap-3">
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-x-1.5 text-label-md">
              <li>
                <Link
                  to="/retos"
                  className="font-display text-primary hover:underline"
                >
                  Retos
                </Link>
              </li>

              <li aria-hidden="true" className="text-text-muted">
                /
              </li>

              <li className="text-on-surface-variant">
                {problem.track}
              </li>
            </ol>
          </nav>

          <h1 className="text-headline-lg-mobile text-text-primary lg:text-headline-md">
            {problem.name}: problema del viajante de comercio
          </h1>
        </div>

        <TspModelDialog />
      </header>

      {/* Área principal */}
      <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">

        {/* Tablero */}
        <section
          aria-labelledby="tsp-board-title"
          className="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-card p-2 sm:p-3 lg:min-h-0 lg:overflow-y-auto"
        >
          <h2 id="tsp-board-title" className="sr-only">
            {showComparison
              ? 'Comparación de recorridos'
              : 'Tablero del viajante de comercio'}
          </h2>

          {notice && (
            <p role="alert" className="text-body-sm text-error">
              {notice}
            </p>
          )}

          {showComparison ? (
            <TspComparisonView
              tamanoTablero={tamanoTablero}
              inicio={inicio}
              destinos={destinos}
              results={results}
              running={running}
              onSquareClick={busy ? undefined : handleSquare}
            />
          ) : (
            <>
              <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">
                <TspDynamicBoard
                  inicio={inicio}
                  destinos={destinos}
                  ruta={result?.ruta}
                  tamanoTablero={tamanoTablero}
                  label={
                    result
                      ? `Recorrido TSP de ${modo}`
                      : 'Tablero interactivo para seleccionar destinos TSP'
                  }
                  onSquareClick={busy ? undefined : handleSquare}
                  className="w-full max-w-[620px] lg:w-[min(100cqw,100cqh)]"
                />
              </div>

              <div className="flex min-h-11 flex-col justify-center gap-1 px-1">
                {result ? (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-body-sm text-primary"
                  >
                    <Icon name="verified" className="text-[18px]" />

                    {result.completo && result.verificacion.valida
                      ? 'Recorrido óptimo encontrado y validado.'
                      : 'Recorrido encontrado sin óptimo demostrado.'}
                  </p>
                ) : (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-body-sm text-text-muted"
                  >
                    <Icon
                      name={pending ? 'progress_activity' : 'touch_app'}
                      className={`text-[18px] text-primary ${
                        pending ? 'motion-safe:animate-spin' : ''
                      }`}
                    />

                    {pending
                      ? `Calculando con ${
                          modo === 'comunidad'
                            ? 'Backtracking con Ramificación y Poda'
                            : 'Backtracking exhaustivo'
                        }…`
                      : 'Selecciona una casilla inicial y agrega los destinos en el tablero.'}
                  </p>
                )}
              </div>
            </>
          )}
        </section>

        {/* Panel lateral */}
        <aside
          aria-label="Controles del problema TSP"
          className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-1"
        >
          <TspControlsPanel
            inicio={inicio}
            destinos={destinos}
            tamanoTablero={tamanoTablero}
            selectionMode={selectionMode}
            modo={modo}
            status={status}
            running={running}
            elapsedMs={current ? solver.elapsedMs : 0}
            error={current ? solver.error : null}
            onTamanoTableroChange={handleBoardSizeChange}
            onSelectionModeChange={setSelectionMode}
            onModeChange={changeMode}
            onRun={run}
            onCancel={solver.cancel}
            onRemoveDestination={(destino) => {
              setConfig((previous) => ({
                ...previous,
                destinos: previous.destinos.filter(
                  (item) => item !== destino,
                ),
              }))

              setNotice('')
            }}
            onClearDestinations={() => {
              setConfig((previous) => ({
                ...previous,
                destinos: [],
              }))

              setNotice('')
            }}
            onReset={reset}
          />

          {modo !== 'ambos' && (
            <TspResultsPanel
              algorithm={modo}
              result={result}
              pending={pending}
              tamanoTablero={tamanoTablero}
            />
          )}
        </aside>
      </div>
    </div>
  )
}
