import { useRef } from 'react'
import { Icon } from '../ui/Icon'

/** “¿Cómo funciona?”: el modelo del problema en un diálogo nativo (foco, Esc, clic fuera). */
export function ModelDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const close = () => dialogRef.current?.close()

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-label-md text-primary hover:bg-surface-card-hover"
      >
        <Icon name="schema" className="text-[18px]" />
        ¿Cómo funciona?
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="model-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="m-auto w-[min(100%-2rem,32rem)] rounded-xl bg-surface-card p-0 text-on-surface shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="model-title" className="flex items-center gap-2 font-display text-headline-sm text-text-primary">
              <Icon name="schema" className="text-[22px] text-primary" />
              Modelo
            </h2>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={close}
              className="flex size-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-card-hover hover:text-text-primary"
            >
              <Icon name="close" className="text-[22px]" />
            </button>
          </div>
          <ul className="flex flex-col gap-2 text-body-md text-on-surface-variant">
            <li>
              <strong className="text-text-primary">Grafo de reinas:</strong> un vértice por casilla y una arista si
              una reina puede atacar de una a la otra (fila, columna o diagonal).
            </li>
            <li>
              <strong className="text-text-primary">Solución:</strong> pintar todas las casillas con el menor número
              de colores sin que dos casillas unidas compartan color.
            </li>
            <li>
              <strong className="text-text-primary">DSATUR:</strong> pinta primero la casilla que ve más colores
              distintos entre sus vecinas y le da el menor color libre. No retrocede.
            </li>
            <li>
              <strong className="text-text-primary">Por grupos (nuestro):</strong> arma un color completo antes de
              pasar al siguiente. Son candidatas las casillas sin color que no atacan a ninguna del grupo.
              <ol className="mt-1 list-decimal pl-5">
                <li>Entra primero la candidata con más vecinas sin color: la más conflictiva de lo que queda.</li>
                <li>
                  Después, la que tiene menos vecinas entre las candidatas, porque descarta menos opciones. En
                  empate, la que tiene más vecinas sin color.
                </li>
                <li>Cuando no quedan candidatas, se abre el grupo del color siguiente.</li>
              </ol>
              Los empates restantes los gana la casilla de menor índice. No retrocede.
            </li>
            <li>
              <strong className="text-text-primary">Cota inferior:</strong> casillas que se atacan todas entre sí
              necesitan colores distintos. Si un algoritmo usa justo esa cantidad, su resultado es óptimo; si usa
              más, no queda demostrado ni que lo sea ni que no.
            </li>
          </ul>
        </div>
      </dialog>
    </>
  )
}
