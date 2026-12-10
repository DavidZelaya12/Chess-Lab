import { cn } from '../../lib/cn'
import { formatInt, formatMs } from '../../lib/format'
import {
  ALGORITHM_INFO,
  type Algorithm,
  type SolveMode,
} from '../../lib/tsp'
import type { SolverStatus } from '../../lib/useTspSolver'
import {
  MIN_TAMANO_TABLERO,
  MAX_TAMANO_TABLERO,
  MIN_DESTINOS,
  MAX_DESTINOS,
  nombre_casilla,
} from '../../../../algoritmos/tsp/tsp'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'

export type SelectionMode = 'inicio' | 'destino'

type TspControlsPanelProps = {
  inicio: number
  destinos: number[]
  tamanoTablero: number
  selectionMode: SelectionMode
  modo: SolveMode
  status: SolverStatus
  running: Algorithm[]
  elapsedMs: number
  error: string | null
  onTamanoTableroChange: (tamano: number) => void
  onSelectionModeChange: (mode: SelectionMode) => void
  onModeChange: (mode: SolveMode) => void
  onRun: () => void
  onCancel: () => void
  onRemoveDestination: (destino: number) => void
  onClearDestinations: () => void
  onReset: () => void
}

const BOARD_SIZES = Array.from(
  { length: MAX_TAMANO_TABLERO - MIN_TAMANO_TABLERO + 1 },
  (_, index) => MIN_TAMANO_TABLERO + index,
)

/** Configuración de la instancia y ejecución de los algoritmos TSP. */
export function TspControlsPanel({
  inicio,
  destinos,
  tamanoTablero,
  selectionMode,
  modo,
  status,
  running,
  elapsedMs,
  error,
  onTamanoTableroChange,
  onSelectionModeChange,
  onModeChange,
  onRun,
  onCancel,
  onRemoveDestination,
  onClearDestinations,
  onReset,
}: TspControlsPanelProps) {
  const busy = status === 'running'

  const canRun =
    destinos.length >= MIN_DESTINOS &&
    destinos.length <= MAX_DESTINOS

  const modeOptions: {
    id: SolveMode
    name: string
    detail: string
  }[] = [
    {
      id: 'comunidad',
      name: ALGORITHM_INFO.comunidad.name,
      detail: 'Backtracking optimizado con Ramificación y Poda mediante MST',
    },
    {
      id: 'nuestro',
      name: ALGORITHM_INFO.nuestro.name,
      detail: 'Backtracking exhaustivo: explora todas las permutaciones sin poda',
    },
    {
      id: 'ambos',
      name: 'Comparar ambos',
      detail: 'Misma instancia para los dos algoritmos',
    },
  ]

  const runLabel =
    modo === 'ambos'
      ? 'Comparar algoritmos'
      : `Resolver con ${ALGORITHM_INFO[modo].name}`

  return (
    <section
      aria-labelledby="tsp-controls-title"
      className="flex flex-col gap-3 rounded-xl bg-surface-card p-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="tsp-controls-title"
          className="font-display text-label-lg text-text-primary"
        >
          Configuración
        </h2>

        <button
          type="button"
          aria-label="Restablecer configuración"
          title="Restablecer configuración"
          disabled={busy}
          onClick={onReset}
          className="flex size-11 items-center justify-center rounded-md text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary disabled:opacity-40"
        >
          <Icon name="restart_alt" className="text-[20px]" />
        </button>
      </div>

      <fieldset
        disabled={busy}
        className="flex min-w-0 flex-col gap-3 disabled:opacity-60"
      >
        {/* Tamaño del tablero */}
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-label-md text-text-primary">
            Tamaño del tablero
          </h3>

          <div
            role="group"
            aria-label="Tamaño del tablero"
            className="flex gap-1 rounded-lg bg-surface-container-lowest p-1"
          >
            {BOARD_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                aria-pressed={size === tamanoTablero}
                aria-label={`Tablero ${size}×${size}`}
                onClick={() => onTamanoTableroChange(size)}
                className={cn(
                  'flex min-h-10 flex-1 items-center justify-center rounded-md text-label-md tabular transition-colors',
                  size === tamanoTablero
                    ? 'bg-primary-container text-on-primary'
                    : 'text-on-surface-variant enabled:hover:bg-surface-card-hover enabled:hover:text-text-primary',
                )}
              >
                {size}
              </button>
            ))}
          </div>

          <p className="text-body-sm text-text-muted">
            Selecciona un tablero entre 6×6 y 10×10.
          </p>
        </div>

        {/* Selección de casilla inicial y destinos */}
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-label-md text-text-primary">
            Selección de casillas
          </h3>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-container-lowest p-1">
            <button
              type="button"
              aria-pressed={selectionMode === 'inicio'}
              onClick={() => onSelectionModeChange('inicio')}
              className={segmentClass(selectionMode === 'inicio')}
            >
              <Icon name="flag" className="text-[18px]" />
              Elegir inicio
            </button>

            <button
              type="button"
              aria-pressed={selectionMode === 'destino'}
              onClick={() => onSelectionModeChange('destino')}
              className={segmentClass(selectionMode === 'destino')}
            >
              <Icon name="location_on" className="text-[18px]" />
              Agregar destino
            </button>
          </div>

          <p className="text-body-sm text-text-muted">
            {selectionMode === 'inicio'
              ? 'Haz clic en el tablero para establecer la casilla inicial.'
              : 'Haz clic en el tablero para agregar casillas que deberán visitarse.'}
          </p>
        </div>

        {/* Casilla inicial */}
        <div className="flex items-center justify-between rounded-lg bg-surface-container p-2.5">
          <div className="flex flex-col gap-0.5">
            <span className="text-label-sm uppercase text-text-muted">
              Punto de partida y regreso
            </span>

            <span className="font-display text-headline-sm text-text-primary">
              {nombre_casilla(inicio, tamanoTablero).toUpperCase()}
            </span>
          </div>

          <Icon name="flag" className="text-[24px] text-primary" />
        </div>

        {/* Destinos seleccionados */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-label-md text-text-primary">
              Destinos seleccionados
            </h3>

            <span className="font-mono text-body-sm text-text-muted tabular">
              {formatInt(destinos.length)} / {MAX_DESTINOS}
            </span>
          </div>

          {destinos.length === 0 ? (
            <p className="rounded-lg bg-surface-container p-3 text-center text-body-sm text-text-muted">
              No hay destinos seleccionados. Puedes ejecutar el algoritmo con cero destinos.
            </p>
          ) : (
            <ul className="flex flex-wrap gap-1.5">
              {destinos.map((destino, index) => (
                <li
                  key={destino}
                  className="flex items-center gap-1 rounded-md bg-surface-container px-2 py-1"
                >
                  <span className="font-mono text-body-sm text-text-primary">
                    {index + 1}. {nombre_casilla(destino, tamanoTablero).toUpperCase()}
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Eliminar destino ${nombre_casilla(destino, tamanoTablero)}`}
                    onClick={() => onRemoveDestination(destino)}
                    className="flex size-7 items-center justify-center rounded text-text-muted hover:bg-surface-card-hover hover:text-text-primary disabled:opacity-40"
                  >
                    <Icon name="close" className="text-[16px]" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {destinos.length > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={onClearDestinations}
              className="self-start text-body-sm text-primary hover:underline disabled:opacity-40"
            >
              Limpiar destinos
            </button>
          )}

          <p className="text-body-sm text-text-muted">
            Se permite seleccionar entre {MIN_DESTINOS} y {MAX_DESTINOS} destinos.
          </p>
        </div>

        {/* Selección de algoritmo */}
        <div className="flex flex-col gap-1.5">
          <h3 className="font-display text-label-md text-text-primary">
            Algoritmo
          </h3>

          <div className="flex flex-col gap-1.5">
            {modeOptions.map((option) => {
              const active = modo === option.id

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onModeChange(option.id)}
                  className={cn(
                    'flex min-h-12 flex-col justify-center rounded-lg border-2 px-2.5 py-1.5 text-left transition-colors',
                    active
                      ? 'border-primary-container bg-primary-container/15'
                      : 'border-transparent bg-surface-container',
                  )}
                >
                  <span className="font-display text-label-lg text-text-primary">
                    {option.name}
                  </span>

                  <span className="text-body-sm text-text-muted">
                    {option.detail}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </fieldset>

      {/* Ejecución */}
      {busy ? (
        <div className="flex flex-col gap-2 rounded-lg bg-surface-container p-2.5">
          <p
            role="status"
            className="flex items-center gap-2 text-body-sm text-on-surface"
          >
            <Icon
              name="progress_activity"
              className="text-[20px] text-primary motion-safe:animate-spin"
            />

            <span>
              Calculando...
              <span className="ml-1 font-mono text-primary tabular">
                {formatMs(elapsedMs)}
              </span>
            </span>
          </p>

          <div className="flex flex-col gap-1">
            {running.map((algorithm) => (
              <span
                key={algorithm}
                className="text-body-sm text-text-muted"
              >
                {ALGORITHM_INFO[algorithm].name}: ejecutándose
              </span>
            ))}
          </div>

          <Button
            variant="secondary"
            icon="stop"
            onClick={onCancel}
            className="w-full"
          >
            Cancelar
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button
            icon={modo === 'ambos' ? 'compare_arrows' : 'play_arrow'}
            disabled={!canRun}
            onClick={onRun}
            className="w-full"
          >
            {runLabel}
          </Button>

          {!canRun && (
            <p className="text-center text-body-sm text-text-muted">
              Se permiten entre {MIN_DESTINOS} y {MAX_DESTINOS} destinos.
            </p>
          )}

          {status === 'cancelled' && (
            <p role="status" className="text-body-sm text-text-muted">
              El cálculo fue cancelado.
            </p>
          )}

          {status === 'error' && (
            <p role="alert" className="text-body-sm text-error">
              {error ?? 'Ocurrió un error al ejecutar los algoritmos.'}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function segmentClass(active: boolean): string {
  return cn(
    'flex min-h-11 items-center justify-center gap-1 rounded-md px-1 text-label-md transition-colors',
    active
      ? 'bg-primary-container text-on-primary'
      : 'text-on-surface-variant hover:bg-surface-card-hover hover:text-text-primary',
  )
}
