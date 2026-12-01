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
              <strong className="text-text-primary">Nodo:</strong> cada par (pieza, casilla), p. ej. “reina 2 en
              e4”.
            </li>
            <li>
              <strong className="text-text-primary">Arista:</strong> dos nodos no pueden coexistir (misma pieza,
              misma casilla o una ataca a la otra, en ambas direcciones).
            </li>
            <li>
              <strong className="text-text-primary">Simetría:</strong> entre piezas iguales, la de menor número va
              en la casilla menor. No cambia el máximo y evita repetir la misma colocación en otro orden.
            </li>
            <li>
              <strong className="text-text-primary">Simplificación:</strong> se ignora la línea de visión; cada
              pieza ataca todo su patrón aunque haya algo en medio.
            </li>
            <li>
              <strong className="text-text-primary">Solución:</strong> un conjunto independiente del grafo; su
              tamaño es el número de piezas colocadas.
            </li>
          </ul>
        </div>
      </dialog>
    </>
  )
}
