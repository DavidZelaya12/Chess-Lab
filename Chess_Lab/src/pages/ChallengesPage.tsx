import { ChessBoard } from '../components/board/ChessBoard'
import { PageIntro } from '../components/layout/PageIntro'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { StatGroup } from '../components/ui/StatGroup'
import { PROBLEMS, problemPath } from '../data/problems'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function ChallengesPage() {
  useDocumentTitle('Retos')

  return (
    <>
      <PageIntro
        eyebrow="Suite curada • Tablero 8×8"
        eyebrowIcon="grid_view"
        title="Retos del laboratorio"
        description="Tres problemas algorítmicos sobre el tablero de 64 casillas. Cada reto tiene su propio espacio de trabajo con tablero, definición y progreso de ejecución."
        aside={
          <StatGroup
            stats={[
              { label: 'Retos', value: '3' },
              { label: 'Disponibles', value: `${PROBLEMS.filter((p) => p.algorithm).length} de 3`, highlight: true },
              { label: 'Casillas', value: '64' },
            ]}
          />
        }
      />

      <section
        aria-labelledby="lista-retos"
        className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12"
      >
        <h2 id="lista-retos" className="sr-only">
          Lista de retos
        </h2>
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {PROBLEMS.map((problem) => (
            <li key={problem.id}>
              <article className="flex h-full flex-col gap-5 rounded-lg bg-surface-card p-5 transition-colors hover:bg-surface-card-hover md:p-6">
                <header className="flex items-start gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-lg border-b-4 border-primary-shadow bg-primary-container font-display text-headline-md text-text-primary">
                    {problem.id}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <h3 className="font-display text-headline-md text-text-primary">
                        {problem.name}
                      </h3>
                      <Badge tone={problem.algorithm ? 'primary' : 'dark'} dot={!problem.algorithm} icon={problem.algorithm ? 'check_circle' : undefined}>
                        {problem.algorithm ? 'Disponible' : 'Boceto'}
                      </Badge>
                    </div>
                    <p className="text-label-md uppercase tracking-wider text-primary">
                      {problem.module} • {problem.track}
                    </p>
                  </div>
                </header>

                <div className="grid grid-cols-[minmax(0,7rem)_1fr] items-center gap-4 rounded-lg bg-surface-container p-3">
                  <ChessBoard
                    label={`Vista previa vacía del tablero de ${problem.name}`}
                    coordinates={false}
                    framed={false}
                  />
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="font-display text-label-lg text-text-primary">
                      Nombre del algoritmo
                    </p>
                    <p className="text-body-sm text-text-muted">{problem.algorithm ?? 'En definición'}</p>
                    <p className="mt-1 flex items-center gap-1 text-body-sm text-on-surface-variant">
                      <Icon name="grid_on" className="text-[16px] text-primary" />
                      {problem.algorithm ? problem.workspaceType : `Tablero 8×8 • ${problem.workspaceType}`}
                    </p>
                  </div>
                </div>

                <p className="flex-1 text-body-md text-on-surface-variant">
                  {problem.summary}
                </p>

                <ButtonLink
                  to={problemPath(problem.id)}
                  iconRight="arrow_forward"
                  className="w-full"
                  aria-label={`Abrir laboratorio de ${problem.name}`}
                >
                  Abrir laboratorio
                </ButtonLink>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
