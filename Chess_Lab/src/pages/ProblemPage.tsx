import { Link, useParams } from 'react-router-dom'
import { ChessBoard, type SquareMark } from '../components/board/ChessBoard'
import { LabCard } from '../components/lab/LabCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { PROBLEMS, getProblem, problemPath } from '../data/problems'
import type { Problem } from '../data/types'
import type { Square } from '../lib/chess'
import { cn } from '../lib/cn'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useSessionState } from '../lib/useSessionState'
import { NotFoundPage } from './NotFoundPage'

const TOTAL_SQUARES = 64

const RESERVED_METRICS = [
  { label: 'Nodos explorados', icon: 'account_tree' },
  { label: 'Retrocesos', icon: 'undo' },
  { label: 'Profundidad', icon: 'stacked_line_chart' },
  { label: 'Tiempo', icon: 'timer' },
]

/** Resuelve `/retos/:problemId`; un id inválido muestra la 404. */
export function ProblemRoute() {
  const { problemId } = useParams()
  const problem = getProblem(Number(problemId))
  if (!problem || String(problem.id) !== problemId) return <NotFoundPage />
  // `key` reinicia el estado al cambiar de problema.
  return <ProblemPage key={problem.id} problem={problem} />
}

function ProblemPage({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)
  const [marked, setMarked] = useSessionState<Square[]>(
    `cal:problem:${problem.id}:marks`,
    [],
  )

  const markedCount = marked.length
  const marks = Object.fromEntries(
    marked.map((square) => [square, 'selected' as SquareMark]),
  )

  const toggleSquare = (square: Square) =>
    setMarked((current) =>
      current.includes(square)
        ? current.filter((s) => s !== square)
        : [...current, square],
    )

  const index = PROBLEMS.findIndex((p) => p.id === problem.id)
  const previous = PROBLEMS[index - 1]
  const next = PROBLEMS[index + 1]

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
      {/* Cabecera del problema */}
      <header className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-col gap-2">
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-x-1.5 font-mono text-label-sm uppercase text-on-surface-variant">
              <li>
                <Link to="/retos" className="font-display text-label-md text-primary hover:underline">
                  {problem.module}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{problem.track}</li>
              <li aria-hidden="true">•</li>
              <li>Pendiente de definición</li>
            </ol>
          </nav>
          <h1 className="text-headline-lg-mobile text-text-primary sm:text-headline-xl-mobile lg:text-headline-xl">
            {problem.name}:{' '}
            <span className="text-on-surface-variant">
              [Nombre del algoritmo / En definición]
            </span>
          </h1>
          <p className="max-w-2xl text-body-md text-text-muted">{problem.summary}</p>
        </div>
        <ul className="flex flex-wrap gap-2 lg:max-w-md lg:justify-end lg:pt-6">
          <li>
            <Badge tone="dark" dot className="py-1.5">
              Estado:
              <span className="font-mono text-text-primary">{problem.statusLabel}</span>
            </Badge>
          </li>
          <li>
            <Badge tone="dark" icon="layers" className="py-1.5">
              Tipo:
              <span className="text-primary">{problem.workspaceType}</span>
            </Badge>
          </li>
          <li>
            <Badge tone="dark" icon="timer" className="py-1.5">
              <span className="font-mono tabular" aria-label="Sin tiempo de ejecución">
                --:--
              </span>
            </Badge>
          </li>
        </ul>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* Columna del tablero */}
        <div className="flex min-w-0 flex-col gap-6 xl:sticky xl:top-22 xl:col-span-7">
          <section
            aria-labelledby="board-title"
            className="flex flex-col gap-4 rounded-xl bg-surface-card p-4 md:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary">
                  <Icon name="grid_on" className="text-[24px]" />
                </span>
                <div className="min-w-0">
                  <h2 id="board-title" className="font-display text-headline-sm text-text-primary md:text-headline-md">
                    Tablero 8×8
                  </h2>
                  <p className="text-body-sm text-text-muted md:text-body-md">
                    Espacio reservado para simulación y visualización
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <p className="flex items-baseline gap-1 rounded-lg bg-surface-container-lowest px-3 py-2 text-label-md text-on-surface-variant">
                  Celdas
                  <span className="font-display text-headline-sm text-primary tabular">
                    {markedCount}
                  </span>
                  <span className="text-text-muted">/{TOTAL_SQUARES}</span>
                </p>
                <Badge tone="solid" className="px-3 py-2">
                  Modo estándar
                </Badge>
              </div>
            </div>

            <ChessBoard
              label={`Tablero de ${problem.name}. Pulsa una casilla para marcarla.`}
              marks={marks}
              onSquareClick={toggleSquare}
              className="mx-auto w-full max-w-[620px] bg-surface-container-lowest"
            />

            <div className="flex flex-col gap-3 rounded-lg bg-surface-container p-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2 text-body-sm text-text-muted">
                <Icon name="info" className="text-[18px] text-primary" />
                <span>
                  Pulsa las casillas para marcarlas mientras se define el
                  algoritmo. Las marcas se guardan en esta pestaña.
                </span>
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <span
                  role="status"
                  className="rounded bg-surface-card px-2 py-1 font-mono text-label-sm text-primary"
                >
                  {markedCount === 0
                    ? 'Canvas listo'
                    : `${markedCount} ${markedCount === 1 ? 'marcada' : 'marcadas'}`}
                </span>
                <Button
                  variant="ghost"
                  icon="restart_alt"
                  disabled={markedCount === 0}
                  onClick={() => setMarked([])}
                  className="min-h-9 px-3 py-1.5"
                >
                  Limpiar
                </Button>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="progress-title"
            className="flex flex-col gap-3 rounded-xl bg-surface-card p-4 md:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2
                id="progress-title"
                className="flex items-center gap-2 font-display text-label-lg uppercase text-text-primary"
              >
                <Icon name="bar_chart" className="text-[20px] text-primary" />
                Progreso de la ejecución
              </h2>
              <span className="font-mono text-label-md text-primary tabular">0%</span>
            </div>
            <div
              role="progressbar"
              aria-labelledby="progress-title"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={0}
              className="h-3 w-full overflow-hidden rounded-full bg-surface-container-lowest"
            >
              <div className="h-full w-0 rounded-full bg-primary-container" />
            </div>
            <p className="text-body-sm text-text-muted">
              Sin ejecuciones. La barra avanzará cuando el algoritmo esté implementado.
            </p>
          </section>
        </div>

        {/* Columna de cards */}
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-5">
          <LabCard
            eyebrow="Card 1: Definición del problema"
            icon="edit_document"
            tag={`Boceto #${problem.id}`}
            title="Definición del problema"
            titleId="definition-title"
          >
            <p className="text-body-lg font-medium text-on-surface-variant">
              {problem.definitionPlaceholder}
            </p>
            <ul className="flex flex-col gap-2">
              {problem.definitionSlots.map((slot) => (
                <li
                  key={slot.title}
                  className="rounded-lg border-2 border-dashed border-surface-card-hover p-3"
                >
                  <p className="font-display text-label-lg text-text-primary">
                    {slot.title}
                  </p>
                  <p className="text-body-sm text-text-muted">{slot.hint}</p>
                </li>
              ))}
            </ul>
            <p className="flex items-start gap-2 rounded-lg border-b-2 border-surface-container-high bg-surface-container p-3 text-body-sm text-text-muted">
              <Icon name="edit_note" className="text-[18px] text-primary" />
              El equipo puede redactar aquí el marco del problema y las reglas operativas.
            </p>
          </LabCard>

          <LabCard
            eyebrow="Card 2: Panel de control"
            icon="tune"
            tag="Reservado"
            title="Ejecución del algoritmo"
            titleId="controls-title"
          >
            <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
              <Button icon="play_arrow" disabled>
                Ejecutar
              </Button>
              <Button variant="secondary" icon="skip_next" disabled>
                Paso
              </Button>
              <Button variant="secondary" icon="restart_alt" disabled>
                Reiniciar
              </Button>
            </div>
            <label className="flex flex-col gap-2 text-label-md text-on-surface-variant">
              <span className="flex justify-between">
                Velocidad de animación
                <span className="font-mono text-text-muted">—</span>
              </span>
              <input
                type="range"
                disabled
                defaultValue={50}
                className="w-full cursor-not-allowed accent-primary-container opacity-50"
              />
            </label>
            <p className="flex items-start gap-2 text-body-sm text-text-muted">
              <Icon name="lock" className="text-[18px] text-primary" />
              Los controles se habilitarán cuando se defina el algoritmo de este reto.
            </p>
          </LabCard>

          <LabCard
            eyebrow="Card 3: Métricas"
            icon="monitoring"
            tag="Sin datos"
            title="Métricas del motor"
            titleId="metrics-title"
          >
            <dl className="grid grid-cols-2 gap-2">
              {RESERVED_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="flex flex-col gap-1 rounded-lg bg-surface-container p-3"
                >
                  <dt className="flex items-center gap-1 text-label-sm uppercase text-text-muted">
                    <Icon name={metric.icon} className="text-[14px] text-primary" />
                    {metric.label}
                  </dt>
                  <dd className="font-display text-headline-sm text-text-primary tabular">—</dd>
                </div>
              ))}
            </dl>
          </LabCard>

          <LabCard
            eyebrow="Card 4: Registro"
            icon="terminal"
            tag="0 entradas"
            title="Registro de ejecución"
            titleId="log-title"
          >
            <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg bg-surface-container-lowest p-4 text-center font-mono text-body-sm text-text-muted">
              <Icon name="subject" className="text-[24px] text-surface-card-hover" />
              Sin ejecuciones todavía.
            </div>
          </LabCard>
        </div>
      </div>

      {/* Navegación entre problemas */}
      <nav
        aria-label="Otros retos"
        className="grid grid-cols-1 gap-3 border-t border-surface-card pt-6 sm:grid-cols-2"
      >
        {previous ? (
          <ProblemNavLink problem={previous} direction="previous" />
        ) : (
          <ProblemNavLink direction="hub" />
        )}
        {next ? (
          <ProblemNavLink problem={next} direction="next" />
        ) : (
          <ProblemNavLink direction="hub" align="end" />
        )}
      </nav>
    </div>
  )
}

type ProblemNavLinkProps =
  | { direction: 'previous' | 'next'; problem: Problem; align?: never }
  | { direction: 'hub'; problem?: never; align?: 'start' | 'end' }

function ProblemNavLink({ direction, problem, align }: ProblemNavLinkProps) {
  const end = direction === 'next' || align === 'end'
  const to = problem ? problemPath(problem.id) : '/retos'
  const label =
    direction === 'previous' ? 'Anterior' : direction === 'next' ? 'Siguiente' : 'Volver a'
  const title = problem ? problem.name : 'Todos los retos'
  const icon =
    direction === 'previous' ? 'arrow_back' : direction === 'next' ? 'arrow_forward' : 'grid_view'

  return (
    <Link
      to={to}
      className={cn(
        'flex min-h-16 items-center gap-3 rounded-lg bg-surface-card p-4 transition-colors hover:bg-surface-card-hover',
        end && 'sm:flex-row-reverse sm:text-right',
      )}
    >
      <Icon name={icon} className="text-[22px] text-primary" />
      <span className="flex flex-col">
        <span className="text-label-sm uppercase text-text-muted">{label}</span>
        <span className="font-display text-label-lg text-text-primary">{title}</span>
      </span>
    </Link>
  )
}
