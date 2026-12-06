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
              <strong className="text-text-primary">DSATUR-BA:</strong> fija una clique (cota inferior LB) y retrocede
              buscando menos colores, hasta explorar L nodos.
            </li>
            <li>
              <strong className="text-text-primary">Variante n-reinas:</strong> el color 1 es una solución del problema
              de las n reinas. Agotar la búsqueda solo demuestra el óptimo con esas reinas fijas.
            </li>
          </ul>
        </div>
      </dialog>
    </>
  )
}
