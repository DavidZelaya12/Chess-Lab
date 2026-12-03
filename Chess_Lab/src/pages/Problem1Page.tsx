import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LabBoard, type LabCell } from '../components/board/LabBoard'
import { ModelDialog } from '../components/problem1/ModelDialog'
import { PieceSetPanel } from '../components/problem1/PieceSetPanel'
import { SolverPanel } from '../components/problem1/SolverPanel'
import { TracePanel } from '../components/problem1/TracePanel'
import { Button } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'
import { RANDOM_SETS } from '../data/randomSets'
import type { Problem } from '../data/types'
import { attackersBySquare, directedAttacks } from '../lib/attacks'
import type { TraceFrame } from '../lib/backtrackingTrace'
import {
  ALGORITHM_INFO,
  DEFAULT_COUNTS,
  EXACT_LIMIT_MS,
  MAX_PER_TYPE,
  MAX_TOTAL,
  PIECE_INFO,
  PIECE_TYPES,
  ataca,
  bestResult,
  buildPieces,
  configKey,
  en_conflicto,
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
import { useTracePlayer } from '../lib/useTracePlayer'

type Config = { n: number; counts: PieceCounts }
/** 'paso': el paso a paso de nuestro algoritmo ocupa el tablero. */
type View = 'tablero' | Algorithm | 'paso'

const DEFAULT_CONFIG: Config = { n: 8, counts: DEFAULT_COUNTS }

export function Problem1Page({ problem }: { problem: Problem }) {
  useDocumentTitle(problem.name)

  const [config, setConfig] = useSessionState<Config>('cal:p1:config', DEFAULT_CONFIG)
  const [manual, setManual] = useSessionState<ManualPiece[]>('cal:p1:manual', [])
  const [brush, setBrush] = useState<TipoPieza>('reina')
  const [view, setView] = useState<View>('tablero')
  const [notice, setNotice] = useState('')
  const [hover, setHover] = useState<number | null>(null)
  const solver = useIndependentSetSolver()
  const trace = useTracePlayer()
  const asideRef = useRef<HTMLElement>(null)

  const { n, counts } = config
  const total = totalPieces(counts)
  const firstIndex = firstIndexByType(counts)
  const busy = solver.status === 'running'

  // Los resultados solo valen para la configuración con la que se calcularon.
  const key = configKey(n, counts)
  const results = solver.key === key ? solver.results : {}
  const tracing = trace.state.key === key && trace.state.grafo !== null
  const activeView: View =
    view === 'paso' ? (tracing ? 'paso' : 'tablero') : view !== 'tablero' && results[view] ? view : 'tablero'
  const traceFrame = activeView === 'paso' ? trace.frame : null
  const traceNodes = trace.state.grafo?.nodos ?? []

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
  // Flechas y miniaturas de atacantes: solo en el tablero del usuario.
  const attacks = activeView === 'tablero' ? directedAttacks(placements, verification.conflictos, n) : []
  const attackers = attackersBySquare(placements, attacks)

  const pieceName = (placement: Colocacion) =>
    `${PIECE_INFO[placement.tipo].singular} ${placement.pieza - firstIndex[placement.tipo] + 1}`
  const describe = (placement: Colocacion) => `${pieceName(placement)} (${nombre_casilla(placement.casilla, n)})`

  const shown: Colocacion[] =
    activeView === 'tablero'
      ? placements
      : activeView === 'paso'
        ? // Al terminar se muestra la mejor solución; antes, la rama que se explora.
          ((traceFrame?.evento.tipo === 'fin' ? traceFrame.mejor : traceFrame?.actual)?.map((v) => traceNodes[v]) ?? [])
        : (results[activeView]?.colocadas ?? [])
  // Paso a paso: casilla del último movimiento y casillas posibles de la pieza que se decide.
  const traceEvent = traceFrame?.evento
  const traceSquare =
    traceEvent && (traceEvent.tipo === 'colocar' || traceEvent.tipo === 'quitar')
      ? traceNodes[traceEvent.nodo].casilla
      : null
  const traceCandidates = new Set(traceEvent?.tipo === 'decidir' ? traceEvent.candidatas : [])
  const byCasilla = new Map(shown.map((placement) => [placement.casilla, placement]))

  // Vista previa: la pieza seleccionada bajo el cursor y las casillas que atacaría.
  const previewSquare =
    activeView === 'tablero' && !busy && hover !== null && hover < n * n && !byCasilla.has(hover) && remaining(brush) > 0
      ? hover
      : null
  const ghost: Colocacion | null = previewSquare === null ? null : { pieza: -1, tipo: brush, casilla: previewSquare }
  const previewThreats = new Set(
    ghost
      ? placements
          .filter((p) => ataca(ghost.tipo, ghost.casilla, p.casilla, n) || ataca(p.tipo, p.casilla, ghost.casilla, n))
          .map((p) => p.casilla)
      : [],
  )
  const cells: LabCell[] = Array.from({ length: n * n }, (_, square) => {
    const placement = byCasilla.get(square)
    const conflict = activeView === 'tablero' && conflictSquares.has(square)
    const attackedBy = attackers.get(square) ?? []
    const targets = placement ? placements.filter((p) => attackers.get(p.casilla)?.includes(placement)) : []
    return {
      piece: placement && PIECE_INFO[placement.tipo].code,
      conflict,
      attackers: attackedBy.map((a) => PIECE_INFO[a.tipo].code),
      ghost:
        ghost && square === ghost.casilla
          ? { piece: PIECE_INFO[brush].code, conflict: placements.some((p) => en_conflicto(ghost, p, n)) }
          : undefined,
      marker: ghost
        ? previewThreats.has(square)
          ? 'threat'
          : ataca(ghost.tipo, ghost.casilla, square, n)
            ? 'dot'
            : undefined
        : traceCandidates.has(square) && !placement
          ? 'dot'
          : undefined,
      highlight: square === traceSquare,
      description: [
        nombre_casilla(square, n),
        placement && pieceName(placement).toLowerCase(),
        attackedBy.length > 0 && `atacada por ${attackedBy.map((a) => pieceName(a).toLowerCase()).join(', ')}`,
        targets.length > 0 && `ataca a ${targets.map((t) => pieceName(t).toLowerCase()).join(', ')}`,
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

  /** Cambiar de vista fuera del paso a paso lo termina. */
  const showView = (next: View) => {
    if (next !== 'paso') trace.stop()
    setView(next)
  }

  const changeSize = (next: number) => {
    trace.stop()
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

  const selectBrush = (tipo: TipoPieza) => {
    setBrush(tipo)
    showView('tablero')
    setNotice('')
  }

  const trimManual = (nextCounts: PieceCounts) => {
    setManual((m) => {
      const kept: Record<TipoPieza, number> = { reina: 0, torre: 0, alfil: 0, caballo: 0, rey: 0 }
      return m.filter((p) => kept[p.tipo]++ < nextCounts[p.tipo])
    })
  }

  const changeCounts = (nextCounts: PieceCounts) => {
    trace.stop()
    setConfig((c) => ({ ...c, counts: nextCounts }))
    trimManual(nextCounts)
    setNotice('')
  }

  const changeCount = (tipo: TipoPieza, value: number) => {
    const others = total - counts[tipo]
    const clamped = Math.max(0, Math.min(value, MAX_PER_TYPE, MAX_TOTAL - others))
    changeCounts({ ...counts, [tipo]: clamped })
  }

  /**
   * Set aleatorio “prudente”: sale de una lista precalculada para este tamaño
   * de tablero en la que los dos algoritmos terminan en pocos segundos.
   */
  const randomSet = () => {
    const options = RANDOM_SETS[n] ?? []
    const current = PIECE_TYPES.map(({ tipo }) => counts[tipo]).join(',')
    const others = options.filter((set) => set.join(',') !== current)
    const pool = others.length > 0 ? others : options
    if (pool.length === 0) return
    const picked = pool[Math.floor(Math.random() * pool.length)]
    const next = Object.fromEntries(PIECE_TYPES.map(({ tipo }, i) => [tipo, picked[i]])) as PieceCounts
    changeCounts(next)
  }

  const reset = () => {
    trace.stop()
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
    showView(mode === 'ambos' ? 'nuestro' : mode)
    // En escritorio, la barra lateral sube hasta “Resolver” para que se vean los resultados.
    scrollAsideTo('solver-title')
  }

  /** En escritorio, desplaza la barra lateral hasta la sección con ese título. */
  const scrollAsideTo = (titleId: string) => {
    const aside = asideRef.current
    const section = aside?.querySelector(`#${titleId}`)?.closest('section')
    if (aside && section && aside.scrollHeight > aside.clientHeight) {
      aside.scrollTo({ top: section.getBoundingClientRect().top - aside.getBoundingClientRect().top + aside.scrollTop })
    }
  }

  const copyToBoard = (algorithm: Algorithm) => {
    const result = results[algorithm]
    if (!result) return
    setManual(result.colocadas.map(({ tipo, casilla }) => ({ tipo, casilla })))
    showView('tablero')
    setNotice('Solución copiada a tu tablero: ya puedes modificarla.')
  }

  const shownResult = activeView === 'tablero' || activeView === 'paso' ? null : results[activeView]
  const best = bestResult(results)
  const optimum = best?.garantizado ? best.piezas : null
  const k = placements.length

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
              <li className="text-on-surface-variant">Conjunto independiente máximo</li>
            </ol>
          </nav>
          <h1 className="text-headline-lg-mobile text-text-primary lg:text-headline-md">
            {problem.name}: máximo de piezas sin ataques
          </h1>
        </div>
        <ModelDialog />
      </header>

      <div className="flex flex-col gap-4 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Tablero: lo más grande que permita la ventana */}
        <section
          aria-labelledby="board-title"
          className="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-card p-2 sm:p-3 lg:min-h-0"
        >
          <h2 id="board-title" className="sr-only">
            Tablero
          </h2>
          <div className="flex items-center justify-center lg:min-h-0 lg:flex-1 lg:[container-type:size]">
            <LabBoard
              n={n}
              cells={cells}
              attacks={attacks}
              viewKey={activeView}
              onHover={setHover}
              celebrate={
                (activeView === 'tablero' && k > 0 && attacks.length === 0 && k === optimum) ||
                traceEvent?.tipo === 'fin'
              }
              label={
                activeView === 'tablero'
                  ? `Tu tablero ${n}×${n}. Pulsa una casilla para colocar o quitar una pieza.`
                  : activeView === 'paso'
                    ? `Paso a paso de nuestro algoritmo en un tablero ${n}×${n}`
                    : `Solución del ${ALGORITHM_INFO[activeView].name.toLowerCase()} en un tablero ${n}×${n}`
              }
              onSquareClick={activeView === 'tablero' && !busy ? handleSquare : undefined}
              className="w-full lg:w-[min(100cqw,100cqh)]"
            />
          </div>

          {/* Estado: una sola fila bajo el tablero */}
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 px-1">
            {activeView === 'tablero' ? (
              <>
                <BoardStatus
                  k={k}
                  total={total}
                  conflicts={verification.conflictos.map(([a, b]) => `${describe(placements[a])} ↔ ${describe(placements[b])}`)}
                  optimum={optimum}
                  brush={PIECE_INFO[brush].singular}
                />
                <Button
                  variant="ghost"
                  icon="delete_sweep"
                  disabled={k === 0 || busy}
                  onClick={() => setManual([])}
                  className="min-h-10 px-3 py-1.5"
                >
                  Vaciar
                </Button>
              </>
            ) : activeView === 'paso' ? (
              traceFrame && (
                <p role="status" aria-live="polite" className="flex min-w-0 items-center gap-1.5 text-body-sm text-on-surface">
                  <Icon name={TRACE_ICONS[traceFrame.evento.tipo]} className="text-[18px] text-primary" />
                  <span className="min-w-0">{describeTrace(traceFrame, traceNodes, pieceName, n)}</span>
                </p>
              )
            ) : (
              shownResult && (
                <>
                  <p className="flex items-center gap-1.5 text-body-sm text-on-surface">
                    <Icon name="visibility" className="text-[18px] text-primary" />
                    <span>
                      Viendo: <strong className="text-text-primary">{ALGORITHM_INFO[activeView].name.toLowerCase()}</strong>{' '}
                      · {shownResult.colocadas.length} de {total}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <Button
                      variant="ghost"
                      icon="content_copy"
                      disabled={busy}
                      onClick={() => copyToBoard(activeView)}
                      className="min-h-10 px-3 py-1.5"
                    >
                      Copiar a mi tablero
                    </Button>
                    <Button variant="secondary" icon="edit" onClick={() => showView('tablero')} className="min-h-10 px-3 py-1.5">
                      Tu tablero
                    </Button>
                  </div>
                </>
              )
            )}
          </div>

          {notice && (
            <p role="status" className="flex items-start gap-2 rounded-lg bg-surface-container p-2.5 text-body-sm text-on-surface">
              <Icon name="info" className="text-[18px] text-primary" />
              {notice}
            </p>
          )}
        </section>

        {/* Barra lateral: set de piezas y resolver, sin pestañas */}
        <aside ref={asideRef} aria-label="Controles" className="flex min-w-0 flex-col gap-3 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
          <PieceSetPanel
            n={n}
            counts={counts}
            total={total}
            brush={brush}
            placed={(tipo) => used[tipo]}
            disabled={busy}
            onBrush={selectBrush}
            onSizeChange={changeSize}
            onCountChange={changeCount}
            onRandom={randomSet}
            onReset={reset}
          />

          <SolverPanel
            total={total}
            status={solver.key === key || solver.status === 'running' ? solver.status : 'idle'}
            running={solver.running}
            elapsedMs={solver.elapsedMs}
            graph={solver.key === key ? solver.graph : null}
            results={results}
            shown={activeView === 'tablero' || activeView === 'paso' ? null : activeView}
            onRun={run}
            onCancel={solver.cancel}
            onShow={showView}
          />

          <TracePanel
            active={activeView === 'paso'}
            frame={traceFrame}
            playing={trace.state.playing}
            done={trace.state.done}
            canGoBack={trace.canGoBack}
            speed={trace.speed}
            disabled={busy || total === 0}
            onStart={() => {
              trace.start(key, n, buildPieces(counts))
              setView('paso')
              requestAnimationFrame(() => scrollAsideTo('trace-title'))
            }}
            onToggle={trace.toggle}
            onNext={trace.next}
            onPrevious={trace.previous}
            onStop={() => showView('tablero')}
            onSpeed={trace.setSpeed}
          />

          {shownResult && activeView !== 'tablero' && (
            <details className="rounded-xl bg-surface-card p-3 text-body-sm">
              <summary className="cursor-pointer font-display text-label-lg text-text-primary">
                Posiciones de la solución
              </summary>
              <ul aria-label="Posiciones" className="mt-2 flex flex-wrap gap-1.5">
                {shownResult.colocadas.map((placement) => (
                  <li key={placement.pieza} className="rounded bg-surface-container px-2 py-1 font-mono text-on-surface">
                    {describe(placement)}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </aside>
      </div>
    </div>
  )
}

const TRACE_ICONS: Record<TraceFrame['evento']['tipo'], string> = {
  decidir: 'help',
  colocar: 'add_circle',
  quitar: 'undo',
  omitir: 'redo',
  podar: 'content_cut',
  mejor: 'star',
  fin: 'flag',
}

/** Qué está haciendo el algoritmo en este paso, en una frase. */
function describeTrace(
  frame: TraceFrame,
  nodos: Colocacion[],
  pieceName: (placement: Colocacion) => string,
  n: number,
): string {
  const { evento } = frame
  const pieza = (index: number) => {
    const nodo = nodos.find((v) => v.pieza === index)
    return nodo ? pieceName(nodo) : `pieza ${index + 1}`
  }
  switch (evento.tipo) {
    case 'decidir':
      return evento.candidatas.length === 0
        ? `${pieza(evento.pieza)}: no le queda casilla libre, solo puede omitirse.`
        : `${pieza(evento.pieza)}: ${evento.candidatas.length} ${evento.candidatas.length === 1 ? 'casilla posible' : 'casillas posibles'}.`
    case 'colocar':
      return `Coloca ${pieceName(nodos[evento.nodo])} en ${nombre_casilla(nodos[evento.nodo].casilla, n)}.`
    case 'quitar':
      return `Retrocede: quita ${pieceName(nodos[evento.nodo])} de ${nombre_casilla(nodos[evento.nodo].casilla, n)}.`
    case 'omitir':
      return `Omite ${pieza(evento.pieza)} y sigue con la siguiente.`
    case 'podar':
      return `Poda: ${evento.colocadas} colocadas + como mucho ${evento.cota} más ≤ ${evento.mejor} (la mejor). Retrocede.`
    case 'mejor':
      return `¡Nueva mejor solución: ${evento.cantidad} piezas!`
    case 'fin':
      return `Fin: el óptimo es ${frame.mejor.length} piezas, tras ${frame.pasos.toLocaleString('es-ES')} llamadas.`
  }
}

function BoardStatus({
  k,
  total,
  conflicts,
  optimum,
  brush,
}: {
  k: number
  total: number
  /** Pares en conflicto, ya descritos (“Reina 1 (a8) ↔ Reina 2 (b7)”). */
  conflicts: string[]
  optimum: number | null
  brush: string
}) {
  if (k === 0) {
    return (
      <p className="flex items-center gap-1.5 text-body-sm text-text-muted">
        <Icon name="touch_app" className="text-[18px] text-primary" />
        Pulsa una casilla para colocar: {brush.toLowerCase()}.
      </p>
    )
  }
  if (conflicts.length > 0) {
    const [first, ...rest] = conflicts
    return (
      <p
        role="status"
        title={conflicts.join(', ')}
        className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-body-sm text-on-surface"
      >
        <Icon name="error" filled className="text-[18px] text-error" />
        <strong className="text-error">
          {conflicts.length} {conflicts.length === 1 ? 'conflicto' : 'conflictos'}:
        </strong>
        <span>
          {first}
          {rest.length > 0 && ` y ${rest.length} más`}
        </span>
      </p>
    )
  }
  return (
    <p role="status" className="flex items-center gap-1.5 text-body-sm text-on-surface">
      <Icon name="check_circle" filled className="text-[18px] text-primary" />
      {k} de {total} colocadas, sin ataques
      {optimum !== null &&
        (k === optimum ? (
          <strong className="text-primary">· óptimo</strong>
        ) : (
          <span className="text-text-muted">· el óptimo es {optimum}</span>
        ))}
    </p>
  )
}
