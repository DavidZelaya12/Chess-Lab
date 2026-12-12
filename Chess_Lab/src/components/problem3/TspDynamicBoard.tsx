
import { isDarkSquare } from '../../lib/chess'
import { coordenadas_casilla, nombre_casilla } from '../../../../algoritmos/tsp/tsp'

const DURACION_TRAMO_MS = 240

type TspDynamicBoardProps = {
  inicio: number
  destinos: number[]
  ruta?: number[]
  label: string
  tamanoTablero: number
  onSquareClick?: (casilla: number) => void
  className?: string
}

/**
 * Tablero independiente para el Problema 3.
 * Permite dimensiones variables sin modificar ChessBoard.
 */
export function TspDynamicBoard({
  inicio,
  destinos,
  ruta,
  label,
  tamanoTablero,
  onSquareClick,
  className,
}: TspDynamicBoardProps) {
  const dimension =
    Number.isInteger(tamanoTablero) &&
    tamanoTablero >= 6 &&
    tamanoTablero <= 10
      ? tamanoTablero
      : 8

  // Determinar el orden de visita de las casillas.
  const orden = ruta
    ? ruta.slice(0, -1)
    : [inicio, ...destinos]

  const ordenPorCasilla = new Map<number, number>()

  orden.forEach((casilla, index) => {
    ordenPorCasilla.set(casilla, index)
  })

  const files = Array.from(
    { length: dimension },
    (_, index) => String.fromCharCode(97 + index),
  )

  const ranks = Array.from(
    { length: dimension },
    (_, index) => dimension - index,
  )

  return (
    <div
      className={[
        'rounded-xl bg-surface-container-high p-1.5 sm:p-2',
        className ?? '',
      ].join(' ')}
    >
      <div
        role="group"
        aria-label={label}
        className="relative isolate grid aspect-square w-full select-none overflow-hidden rounded"
        style={{
          gridTemplateColumns: `repeat(${dimension}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${dimension}, minmax(0, 1fr))`,
        }}
      >
        {ranks.map((rank, rankIndex) =>
          files.map((file, fileIndex) => {
            const casilla = rankIndex * dimension + fileIndex
            const esInicio = casilla === inicio
            const ordenVisita = ordenPorCasilla.get(casilla)
            const esDestino = destinos.includes(casilla)
            const dark = isDarkSquare(fileIndex, rankIndex)

            const squareClass = [
              'relative flex items-center justify-center',
              esInicio
                ? 'bg-board-active'
                : dark
                  ? 'bg-board-dark'
                  : 'bg-board-light',
            ].join(' ')

            const content = (
              <>
                {fileIndex === 0 && (
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute left-[6%] top-[3%] z-10',
                      'text-[clamp(7px,1.6vw,11px)] font-bold leading-none',
                      dark ? 'text-board-light' : 'text-board-dark',
                    ].join(' ')}
                  >
                    {rank}
                  </span>
                )}

                {rankIndex === dimension - 1 && (
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute bottom-[3%] right-[6%] z-10',
                      'text-[clamp(7px,1.6vw,11px)] font-bold leading-none',
                      dark ? 'text-board-light' : 'text-board-dark',
                    ].join(' ')}
                  >
                    {file}
                  </span>
                )}

                {esDestino && !esInicio && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-[12%] rounded-sm border-[3px] border-primary-shadow bg-primary-container/70"
                  />
                )}

                {ordenVisita !== undefined && (
                  <span
                    className={[
                      'relative z-10 flex size-[52%] items-center justify-center rounded-full',
                      'border-2 border-surface-container-high shadow-md',
                      'font-display text-[clamp(8px,1.8vw,13px)] font-extrabold',
                      esInicio
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-lowest text-primary-fixed',
                    ].join(' ')}
                  >
                    {ordenVisita === 0 ? 'I' : ordenVisita}
                  </span>
                )}
              </>
            )

            if (!onSquareClick) {
              return (
                <div key={casilla} className={squareClass}>
                  {content}
                </div>
              )
            }

            return (
              <button
                key={casilla}
                type="button"
                aria-label={`${nombre_casilla(casilla, dimension)}${
                  esInicio
                    ? ', inicio'
                    : esDestino
                      ? `, destino${ruta ? `, visita ${ordenVisita}` : ''}`
                      : ''
                }`}
                aria-pressed={esInicio || esDestino}
                onClick={() => onSquareClick(casilla)}
                className={[
                  squareClass,
                  'cursor-pointer before:absolute before:inset-0 before:transition-colors',
                  'hover:before:bg-black/5 focus-visible:outline-offset-[-3px]',
                ].join(' ')}
              >
                {content}
              </button>
            )
          }),
        )}

        {ruta && orden.length > 1 && (
          <TspRouteTrace orden={orden} dimension={dimension} />
        )}
      </div>

      {ruta && orden.length > 1 && (
        <div
          role="group"
          aria-label="Leyenda del recorrido"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-2 text-[11px] text-text-muted"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-flex h-2.5 w-5 items-center">
              <span className="absolute inset-x-0 h-[3px] rounded bg-board-light" />
              <span className="absolute inset-x-0 h-[1.5px] rounded bg-on-primary" />
            </span>
            Recorrido de ida
          </span>

          <span className="inline-flex items-center gap-1.5">
            <span className="relative inline-flex h-2.5 w-5 items-center">
              <span className="absolute inset-x-0 h-[3px] rounded bg-board-light" />
              <span className="absolute inset-x-0 h-[1.5px] rounded bg-danger" />
            </span>
            Regreso al inicio
          </span>
        </div>
      )}
    </div>
  )
}

function TspRouteTrace({
  orden,
  dimension,
}: {
  orden: number[]
  dimension: number
}) {
  // El último destino se conecta nuevamente con la casilla inicial.
  const ultimoDestino = orden[orden.length - 1]
  const casillaInicio = orden[0]

  const desdeRegreso = coordenadas_casilla(ultimoDestino, dimension)
  const hastaRegreso = coordenadas_casilla(casillaInicio, dimension)

  const tramoRegreso = `M ${desdeRegreso.columna + 0.5} ${desdeRegreso.fila + 0.5} H ${hastaRegreso.columna + 0.5} V ${hastaRegreso.fila + 0.5}`

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${dimension} ${dimension}`}
      className="pointer-events-none absolute inset-0 z-[1] size-full"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Recorrido desde el inicio hasta el último destino. */}
      {orden.slice(1).map((destino, index) => {
        const origen = orden[index]
        const desde = coordenadas_casilla(origen, dimension)
        const hasta = coordenadas_casilla(destino, dimension)

        // Un recorrido Manhattan posible entre estas dos casillas.
        const tramo = `M ${desde.columna + 0.5} ${desde.fila + 0.5} H ${hasta.columna + 0.5} V ${hasta.fila + 0.5}`

        return (
          <g
            key={`${origen}-${destino}`}
            className="motion-safe:[stroke-dasharray:1_1] motion-safe:animate-[arrow-draw_linear_both]"
            style={{
              animationDelay: `${index * DURACION_TRAMO_MS}ms`,
              animationDuration: `${DURACION_TRAMO_MS}ms`,
            }}
          >
            <path
              d={tramo}
              pathLength={1}
              className="stroke-board-light"
              strokeWidth={0.22}
            />

            <path
              d={tramo}
              pathLength={1}
              className="stroke-on-primary"
              strokeWidth={0.12}
            />
          </g>
        )
      })}

      {/* Regreso desde el último destino hasta el inicio, en rojo. */}
      <g
        className="motion-safe:[stroke-dasharray:1_1] motion-safe:animate-[arrow-draw_linear_both]"
        style={{
          animationDelay: `${(orden.length - 1) * DURACION_TRAMO_MS}ms`,
          animationDuration: `${DURACION_TRAMO_MS}ms`,
        }}
      >
        <path
          d={tramoRegreso}
          pathLength={1}
          className="stroke-board-light"
          strokeWidth={0.22}
        />

        <path
          d={tramoRegreso}
          pathLength={1}
          className="stroke-danger"
          strokeWidth={0.12}
        />
      </g>
    </svg>
  )
}
