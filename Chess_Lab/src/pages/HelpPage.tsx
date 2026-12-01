import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { PieceCard } from '../components/help/PieceCard'
import { RuleItem } from '../components/help/RuleItem'
import { PageIntro } from '../components/layout/PageIntro'
import { Button } from '../components/ui/Button'
import { Eyebrow } from '../components/ui/Eyebrow'
import { Icon } from '../components/ui/Icon'
import { StatGroup } from '../components/ui/StatGroup'
import { PIECES, PIECE_FILTERS, type PieceFilter } from '../data/pieces'
import { RULES } from '../data/rules'
import { cn } from '../lib/cn'
import { matchesQuery } from '../lib/text'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { useSessionState } from '../lib/useSessionState'

const RULE_HASH_PREFIX = '#regla-'

export function HelpPage() {
  useDocumentTitle('Reglas y diccionario')
  const { hash } = useLocation()

  const [filter, setFilter] = useSessionState<PieceFilter>('cal:help:filter', 'all')
  const [query, setQuery] = useState('')

  // Reglas abiertas; un enlace `#regla-<id>` abre la regla correspondiente.
  const [rulesState, setRulesState] = useState(() => ({
    open: new Set<string>(),
    hash: '',
  }))
  if (rulesState.hash !== hash) {
    const open = new Set(rulesState.open)
    if (hash.startsWith(RULE_HASH_PREFIX)) open.add(hash.slice(RULE_HASH_PREFIX.length))
    setRulesState({ open, hash })
  }
  const toggleRule = (id: string) =>
    setRulesState((current) => {
      const open = new Set(current.open)
      if (open.has(id)) open.delete(id)
      else open.add(id)
      return { ...current, open }
    })

  const visiblePieces = PIECES.filter(
    (piece) =>
      (filter === 'all' || piece.category === filter) &&
      matchesQuery(
        query,
        piece.name,
        piece.englishName,
        piece.tagline,
        piece.vectorTitle,
        ...piece.notes.flatMap((note) => [note.title, note.body]),
        ...piece.keywords,
      ),
  )
  const visibleRules = RULES.filter((rule) =>
    matchesQuery(query, rule.title, rule.summary, ...rule.keywords),
  )
  const hasFilters = filter !== 'all' || query.trim() !== ''

  const clearFilters = () => {
    setFilter('all')
    setQuery('')
  }

  return (
    <>
      <PageIntro
        eyebrow="Manual de consulta • Reglas FIDE"
        eyebrowIcon="menu_book"
        title="Reglas y diccionario de piezas"
        description="Guía de piezas, vectores de movimiento, casos especiales, valores tácticos y reglamento oficial del ajedrez tradicional."
        aside={
          <StatGroup
            stats={[
              { label: 'Piezas', value: '6 clases' },
              { label: 'Total piezas', value: '32 en tablero', highlight: true },
              { label: 'Casillas', value: '64' },
            ]}
          />
        }
      />

      {/* Búsqueda y filtros */}
      <div className="bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:px-8 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative block w-full lg:max-w-md">
            <span className="sr-only">Buscar en el diccionario</span>
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar pieza o regla (p. ej. enroque, salto, N-Reinas)"
              className="min-h-11 w-full rounded-lg border-2 border-surface-card-hover bg-surface-base py-2 pl-10 pr-3 text-body-md text-on-surface placeholder:text-text-muted focus:border-primary-container focus:outline-none"
            />
          </label>
          <div
            role="group"
            aria-label="Filtrar por categoría"
            className="scrollbar-none -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0"
          >
            {PIECE_FILTERS.map((option) => {
              const count =
                option.id === 'all'
                  ? PIECES.length
                  : PIECES.filter((p) => p.category === option.id).length
              const active = filter === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.id)}
                  className={cn(
                    'min-h-9 shrink-0 whitespace-nowrap rounded px-4 text-label-md transition-colors active:translate-y-0.5',
                    active
                      ? 'bg-primary-container text-text-primary'
                      : 'bg-surface-card text-on-surface-variant hover:bg-surface-card-hover',
                  )}
                >
                  {option.label}
                  {option.id === 'all' && ` (${count})`}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 md:px-8 md:py-10">
        {/* Diccionario */}
        <section aria-labelledby="diccionario-titulo" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="diccionario-titulo" className="sr-only">
              Diccionario de piezas
            </h2>
            <p role="status" className="text-body-sm text-text-muted">
              {visiblePieces.length === PIECES.length
                ? `Mostrando las ${PIECES.length} piezas`
                : `${visiblePieces.length} de ${PIECES.length} piezas`}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-label-md text-primary hover:underline"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {visiblePieces.length > 0 ? (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visiblePieces.map((piece) => (
                <li key={piece.id}>
                  <PieceCard piece={piece} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-surface-card-hover px-4 py-12 text-center">
              <Icon name="search_off" className="text-[40px] text-text-muted" />
              <p className="font-display text-headline-sm text-text-primary">
                Ninguna pieza coincide
              </p>
              <p className="max-w-sm text-body-md text-text-muted">
                Prueba con otro término o quita el filtro de categoría.
              </p>
              <Button variant="secondary" icon="filter_alt_off" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            </div>
          )}
        </section>

        {/* Reglas especiales */}
        <section
          id="reglas"
          aria-labelledby="reglas-titulo"
          className="-mx-4 flex scroll-mt-20 flex-col gap-6 bg-surface-card px-4 py-6 sm:mx-0 sm:rounded-lg md:p-6"
        >
          <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <div className="flex flex-col gap-1">
              <Eyebrow icon="gavel">Reglamento técnico FIDE</Eyebrow>
              <h2
                id="reglas-titulo"
                className="text-headline-lg-mobile text-text-primary md:text-headline-lg"
              >
                Reglas especiales y condiciones de tablas
              </h2>
            </div>
            <p className="text-body-sm text-text-muted">
              Pulsa cada sección para ver el marco teórico y algorítmico.
            </p>
          </div>

          {visibleRules.length > 0 ? (
            <ol className="flex flex-col gap-3">
              {visibleRules.map((rule) => (
                <RuleItem
                  key={rule.id}
                  rule={rule}
                  number={RULES.indexOf(rule) + 1}
                  open={rulesState.open.has(rule.id)}
                  onToggle={() => toggleRule(rule.id)}
                />
              ))}
            </ol>
          ) : (
            <p className="rounded-lg bg-surface-container p-4 text-body-md text-text-muted">
              Ninguna regla coincide con “{query.trim()}”.
            </p>
          )}
        </section>
      </div>
    </>
  )
}
