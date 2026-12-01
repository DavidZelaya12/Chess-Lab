import { ChessBoard } from '../components/board/ChessBoard'
import { ButtonLink } from '../components/ui/Button'
import {
  HERO_ACTIVE_SQUARE,
  HERO_DOTS,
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
          <div className="w-full max-w-[560px]">
            <ChessBoard
              label="Tablero de demostración: caballo blanco en d4 con sus ocho saltos posibles"
              position={heroPosition}
              marks={{ [HERO_ACTIVE_SQUARE]: 'active' }}
              dots={HERO_DOTS}
            />

          </div>
        </div>
      </div>
    </section>
  )
}
