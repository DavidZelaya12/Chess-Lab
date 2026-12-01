import { ChessBoard } from '../components/board/ChessBoard'
import { ButtonLink } from '../components/ui/Button'
import {
  HERO_ACTIVE_SQUARE,
  HERO_DOTS,
  HERO_ENGINE,
  HERO_FEN,
  HERO_STATS,
} from '../data/landing'
import { parseFen } from '../lib/chess'
import { cn } from '../lib/cn'
import { useDocumentTitle } from '../lib/useDocumentTitle'

const heroPosition = parseFen(HERO_FEN)

export function HomePage() {
  useDocumentTitle()

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-8 md:px-8 lg:py-16">
      <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-lg bg-surface-card px-3 py-1.5 text-label-md">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full bg-primary motion-safe:animate-pulse"
            />
            <span className="font-display uppercase tracking-wider text-primary">
              Sandbox algorítmico
            </span>
            <span className="text-text-muted">/ Complejidad NP-difícil</span>
          </p>

          <div className="flex flex-col gap-3">
            <h1 className="text-headline-xl-mobile text-text-primary sm:text-headline-xl lg:text-[48px] lg:leading-[56px]">
              Chess Algorithm Lab
            </h1>
            <p className="max-w-xl text-body-lg font-medium text-text-muted lg:text-[19px] lg:leading-[30px]">
              Resuelve problemas NP-completos directamente sobre el tablero de 64
              casillas. Enfrenta el branch-and-bound exacto y determinista con
              aproximaciones heurísticas ultrarrápidas.
            </p>
          </div>

          <ButtonLink
            to="/retos"
            size="lg"
            icon="play_arrow"
            className="w-full sm:w-auto"
          >
            Empezar a jugar
          </ButtonLink>

          <ul className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {HERO_STATS.map((stat) => (
              <li
                key={stat.label}
                className="flex flex-col gap-0.5 rounded-lg bg-surface-card p-3"
              >
                <span
                  className={cn('text-label-sm uppercase tracking-wider', stat.tone)}
                >
                  {stat.label}
                </span>
                <span className="font-display text-body-lg font-bold text-text-primary">
                  {stat.value}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-w-0 justify-center lg:col-span-6 lg:justify-end">
          <figure className="flex w-full max-w-[560px] flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-surface-card px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="rounded bg-primary-container px-2 py-0.5 text-label-sm text-on-primary tabular">
                  {HERO_ENGINE.evaluation}
                </span>
                <span className="font-display text-label-md text-text-primary">
                  {HERO_ENGINE.evaluationLabel}
                </span>
              </div>
              <dl className="flex items-center gap-3 text-body-sm text-text-muted">
                <div className="flex gap-1">
                  <dt>Profundidad:</dt>
                  <dd className="font-bold text-on-surface tabular">
                    {HERO_ENGINE.depth}
                  </dd>
                </div>
                <span aria-hidden="true">•</span>
                <div className="flex gap-1">
                  <dt>Nodos:</dt>
                  <dd className="font-bold text-on-surface tabular">
                    {HERO_ENGINE.nodes}
                  </dd>
                </div>
              </dl>
            </div>

            <ChessBoard
              label="Tablero de demostración: caballo blanco en d4 con sus ocho saltos posibles"
              position={heroPosition}
              marks={{ [HERO_ACTIVE_SQUARE]: 'active' }}
              dots={HERO_DOTS}
            />

            <figcaption className="flex flex-col gap-1 px-1 text-label-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 lg:flex-col lg:items-start xl:flex-row xl:items-center">
              <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-on-surface-variant">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-primary-container"
                />
                Solucionador activo: {HERO_ENGINE.solver}
              </span>
              <code className="scrollbar-none overflow-x-auto whitespace-nowrap font-mono text-primary">
                FEN: {HERO_FEN}
              </code>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
