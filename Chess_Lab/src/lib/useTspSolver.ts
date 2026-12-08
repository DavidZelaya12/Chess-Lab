import { useEffect, useRef, useState } from 'react'

import {
  ALGORITHMS,
  type Algorithm,
  type SolveMessage,
  type SolveRequest,
  type TspSolverResult,
} from './tsp'

export type SolverStatus = 'idle' | 'running' | 'cancelled' | 'error'

type SolverState = {
  status: SolverStatus

  /** Instancia a la que pertenecen los resultados. */
  key: string | null

  /** Algoritmos que todavía están ejecutándose. */
  running: Algorithm[]

  /** Resultados obtenidos de cada algoritmo. */
  results: Partial<Record<Algorithm, TspSolverResult>>

  /** Mensaje de error, si ocurre algún problema. */
  error: string | null
}

const INITIAL: SolverState = {
  status: 'idle',
  key: null,
  running: [],
  results: {},
  error: null,
}

/**
 * Hook encargado de ejecutar los algoritmos TSP mediante un Web Worker.
 *
 * Responsabilidades:
 * - Iniciar los cálculos de los algoritmos.
 * - Recibir y almacenar sus resultados.
 * - Medir el tiempo de ejecución.
 * - Controlar el estado de los cálculos.
 * - Cancelar una ejecución en curso.
 * - Manejar errores del Web Worker.
 */
export function useTspSolver() {
  const workerRef = useRef<Worker | null>(null)

  const [state, setState] = useState<SolverState>(INITIAL)

  const [clock, setClock] = useState({
    start: 0,
    now: 0,
  })

  // Actualizar el cronómetro mientras los algoritmos están ejecutándose.
  useEffect(() => {
    if (state.status !== 'running') return

    const id = window.setInterval(() => {
      setClock((current) => ({
        ...current,
        now: performance.now(),
      }))
    }, 100)

    return () => window.clearInterval(id)
  }, [state.status])

  // Terminar el Worker si el componente se desmonta.
  useEffect(() => {
    return () => {
      workerRef.current?.terminate()
      workerRef.current = null
    }
  }, [])

  /** Termina el Worker actual, si existe. */
  const stopWorker = () => {
    workerRef.current?.terminate()
    workerRef.current = null
  }

  /**
   * Inicia la resolución de una instancia.
   *
   * Si se seleccionan ambos algoritmos, los dos reciben
   * exactamente los mismos datos.
   */
  const run = (key: string, request: SolveRequest) => {
    // Evitar que continúe un cálculo anterior.
    stopWorker()

    // Crear el nuevo Web Worker.
    const worker = new Worker(
      new URL('../workers/tsp.worker.ts', import.meta.url),
      { type: 'module' },
    )

    workerRef.current = worker

    const now = performance.now()

    setClock({
      start: now,
      now,
    })

    // Determinar qué algoritmos deben ejecutarse.
    const running: Algorithm[] =
      request.modo === 'ambos'
        ? [...ALGORITHMS]
        : [request.modo]

    setState((previous) => {
      // Conservar resultados si la instancia no cambió.
      const kept: Partial<Record<Algorithm, TspSolverResult>> =
        previous.key === key
          ? { ...previous.results }
          : {}

      // Eliminar resultados de los algoritmos que se ejecutarán nuevamente.
      for (const algorithm of running) {
        delete kept[algorithm]
      }

      return {
        status: 'running',
        key,
        running,
        results: kept,
        error: null,
      }
    })

    // Recibir mensajes enviados por el Web Worker.
    worker.onmessage = (event: MessageEvent<SolveMessage>) => {
      const message = event.data

      if (message.type === 'resultado') {
        setState((previous) => ({
          ...previous,

          running: previous.running.filter(
            (algorithm) => algorithm !== message.algoritmo,
          ),

          results: {
            ...previous.results,
            [message.algoritmo]: message.resultado,
          },
        }))
      } else if (message.type === 'error') {
        stopWorker()

        setClock((current) => ({
          ...current,
          now: performance.now(),
        }))

        setState((previous) => ({
          ...previous,
          status: 'error',
          running: [],
          error: message.mensaje,
        }))
      } else {
        // Ambos algoritmos terminaron.
        stopWorker()

        setClock((current) => ({
          ...current,
          now: performance.now(),
        }))

        setState((previous) => ({
          ...previous,
          status: 'idle',
          running: [],
          error: null,
        }))
      }
    }

    // Manejar errores inesperados del Worker.
    worker.onerror = () => {
      stopWorker()

      setClock((current) => ({
        ...current,
        now: performance.now(),
      }))

      setState((previous) => ({
        ...previous,
        status: 'error',
        running: [],
        error: 'No se pudo ejecutar el Web Worker.',
      }))
    }

    // Enviar la instancia al Worker.
    worker.postMessage(request)
  }

  /** Cancela la ejecución actual. */
  const cancel = () => {
    stopWorker()

    setClock((current) => ({
      ...current,
      now: performance.now(),
    }))

    setState((previous) => ({
      ...previous,
      status: 'cancelled',
      running: [],
      error: null,
    }))
  }

  return {
    ...state,

    /** Tiempo transcurrido desde que comenzó la ejecución. */
    elapsedMs: clock.now - clock.start,

    /** Inicia los cálculos. */
    run,

    /** Cancela los cálculos actuales. */
    cancel,
  }
}
