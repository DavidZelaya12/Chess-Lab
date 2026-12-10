import { useRef } from 'react'
import { Icon } from '../ui/Icon'

/**
 * Explicación del funcionamiento del problema TSP.
 * Mantiene el mismo diseño de ModelDialog de los problemas 1 y 2.
 */
export function TspModelDialog() {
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
        aria-labelledby="tsp-model-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
        className="m-auto w-[min(100%-2rem,32rem)] rounded-xl bg-surface-card p-0 text-on-surface shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2
              id="tsp-model-title"
              className="flex items-center gap-2 font-display text-headline-sm text-text-primary"
            >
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
              <strong className="text-text-primary">Problema TSP:</strong>{' '}
              encontrar la ruta más corta que visite todos los destinos
              exactamente una vez y regrese al inicio.
            </li>

            <li>
              <strong className="text-text-primary">Distancia:</strong>{' '}
              se utiliza Manhattan, sumando los desplazamientos horizontales
              y verticales. No se simulan movimientos de piezas.
            </li>

            <li>
              <strong className="text-text-primary">Comunidad:</strong>{' '}
              utiliza Backtracking con Ramificación y Poda. Calcula una
              cota inferior mediante un Árbol de Expansión Mínima (MST)
              para descartar recorridos que no pueden mejorar la mejor
              solución encontrada.
            </li>

            <li>
              <strong className="text-text-primary">Nuestro algoritmo:</strong>{' '}
              utiliza Backtracking exhaustivo. Explora todas las
              permutaciones posibles.
            </li>

            <li>
              <strong className="text-text-primary">Comparación:</strong>{' '}
              ambos algoritmos resuelven la misma instancia y buscan
              el recorrido óptimo. Se comparan sus distancias, tiempos,
              llamadas recursivas y ramas descartadas.
            </li>
          </ul>
        </div>
      </dialog>
    </>
  )
}
