import { useState } from 'react'
import { Link } from 'react-router-dom'

import { TspBoard } from '../components/problem3/TspBoard'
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

import { MAX_DESTINOS } from '../../../algoritmos/tsp/tsp'

type TspConfig = {
  inicio: number
  destinos: number[]
  modo: SolveMode
}

const DEFAULT_CONFIG: TspConfig = {
  inicio: 0,
  destinos: [],
  modo: 'ambos',
}

/**
 * =============================================================================
 * PROBLEMA 3 · Problema del Viajante de Comercio (TSP)
 * =============================================================================
 *
 * Pantalla principal del problema.
 *
 * Integra:
 * - Tablero de ajedrez interactivo.
 * - Selección de casilla inicial.
 * - Selección de destinos.
 * - Configuración de algoritmos.
 * - Ejecución mediante Web Workers.
 * - Visualización de resultados.
 * - Comparación de algoritmos.
 * - Explicación del modelo matemático.
 *
 * =============================================================================
 */

export function Problem3Page({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  // Configuración persistente de la instancia TSP.
  const [config, setConfig] = useSessionState<TspConfig>(
    'cal:p3:config',
    DEFAULT_CONFIG,
  )

  // Modo de selección actual del tablero.
  const [selectionMode, setSelectionMode] =
    useState<SelectionMode>('destino')

  // Mensajes de validación para el usuario.
  const [notice, setNotice] = useState('')

  // Controlador de ejecución de los algoritmos.
  const solver = useTspSolver()

  const { inicio, destinos, modo } = config

  // Identificar los resultados correspondientes a la instancia actual.
  const key = configKey({ inicio, destinos })

  const current = solver.key === key

  const results = current ? solver.results : {}
  const running = current ? solver.running : []

  const status = current ? solver.status : 'idle'
  const busy = status === 'running'

  // Identificar el algoritmo individual cuando no se comparan ambos.
  const algorithm = modo === 'ambos' ? null : modo

  const result = algorithm ? results[algorithm] : undefined

  const pending = algorithm ? running.includes(algorithm) : false

  // Mostrar la comparación cuando exista una ejecución o resultados.
  const showComparison =
    modo === 'ambos' &&
    (busy || Object.keys(results).length > 0)

  /**
   * =============================================================================
   * SELECCIÓN DE CASILLAS
   * =============================================================================
   *
   * Modo inicio:
   * establece una nueva casilla inicial.
   *
   * Modo destino:
   * agrega o elimina destinos del recorrido.
   */

  const handleSquare = (casilla: number) => {
    if (busy) return

    // Establecer una nueva casilla inicial.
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

    // El inicio no puede ser también un destino.
    if (casilla === inicio) {
      setNotice(
        'La casilla inicial no puede seleccionarse también como destino.',
      )
      return
    }

    // Si el destino ya existe, eliminarlo.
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

    // Comprobar el máximo permitido.
    if (destinos.length >= MAX_DESTINOS) {
      setNotice(
        `El máximo permitido es ${MAX_DESTINOS} destinos.`,
      )
      return
    }

    // Agregar un nuevo destino.
    setConfig((previous) => ({
      ...previous,
      destinos: [...previous.destinos, casilla],
    }))

    setNotice('')
  }

  /**
   * =============================================================================
   * CONFIGURACIÓN DE ALGORITMOS
   * =============================================================================
   */

  const changeMode = (next: SolveMode) => {
    setConfig((previous) => ({
      ...previous,
      modo: next,
    }))
  }

  /**
   * =============================================================================
   * EJECUCIÓN
   * =============================================================================
   */

  const run = () => {
    if (busy) return

    if (destinos.length === 0) {
      setNotice(
        'Selecciona al menos un destino antes de ejecutar el algoritmo.',
      )
      return
    }

    solver.run(key, {
      instancia: {
        inicio,
        destinos: [...destinos],
      },
      modo,
    })

    setNotice('')
  }

  /**
   * =============================================================================
   * RESTABLECER CONFIGURACIÓN
   * =============================================================================
   */

  const reset = () => {
    setConfig(DEFAULT_CONFIG)
    setSelectionMode('destino')
    setNotice('')
  }

  /**
   * =============================================================================
   * INTERFAZ PRINCIPAL
   * =============================================================================
   */

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-4 md:px-8 lg:h-[calc(100svh-4rem)] lg:min-h-[640px]">

      {/* ================================================================
          ENCABEZADO
      ================================================================ */}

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

        {/* Acceso al modelo matemático. */}
        <TspModelDialog />

      </header>

      {/* ================================================================
          ÁREA PRINCIPAL
      ================================================================ */}

      <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">

        {/* ============================================================
            TABLERO Y COMPARACIÓN
        ============================================================ */}

        <section
          aria-labelledby="tsp-board-title"
          className="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-card p-2 sm:p-3 lg:min-h-0 lg:overflow-y-auto"
        >

          <h2 id="tsp-board-title" className="sr-only">
            {showComparison
              ? 'Comparación de recorridos'
              : 'Tablero del viajante de comercio'}
          </h2>

          {/* Mensajes de validación. */}
          {notice && (
            <p role="alert" className="text-body-sm text-error">
              {notice}
            </p>
          )}

          {/* Mostrar ambos algoritmos o un solo tablero. */}
          {showComparison ? (
            <TspComparisonView
              inicio={inicio}
              destinos={destinos}
              results={results}
              running={running}
              onSquareClick={busy ? undefined : handleSquare}
            />
          ) : (
            <>

              {/* Tablero individual. */}
              <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">

                <TspBoard
                  inicio={inicio}
                  destinos={destinos}
                  ruta={result?.ruta}
                  label={
                    result
                      ? `Recorrido TSP de ${modo}`
                      : 'Tablero interactivo para seleccionar destinos TSP'
                  }
                  onSquareClick={busy ? undefined : handleSquare}
                  className="w-full max-w-[620px] lg:w-[min(100cqw,100cqh)]"
                />

              </div>

              {/* Estado del algoritmo. */}
              <div className="flex min-h-11 flex-col justify-center gap-1 px-1">

                {result ? (
                  <p
                    role="status"
                    className="flex items-center gap-1.5 text-body-sm text-primary"
                  >
                    <Icon
                      name="verified"
                      className="text-[18px]"
                    />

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
                            ? 'Held-Karp'
                            : 'Ramificación y Poda'
                        }…`
                      : 'Selecciona una casilla inicial y agrega los destinos en el tablero.'}
                  </p>
                )}

              </div>

            </>
          )}

        </section>

        {/* ============================================================
            PANEL LATERAL
        ============================================================ */}

        <aside
          aria-label="Controles del problema TSP"
          className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-1"
        >

          {/* Controles de configuración y ejecución. */}
          <TspControlsPanel
            inicio={inicio}
            destinos={destinos}
            selectionMode={selectionMode}
            modo={modo}
            status={status}
            running={running}
            elapsedMs={current ? solver.elapsedMs : 0}
            error={current ? solver.error : null}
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

          {/* Resultados individuales cuando no se comparan ambos. */}
          {modo !== 'ambos' && (
            <TspResultsPanel
              algorithm={modo}
              result={result}
              pending={pending}
            />
          )}

        </aside>

      </div>
    </div>
  )
}
