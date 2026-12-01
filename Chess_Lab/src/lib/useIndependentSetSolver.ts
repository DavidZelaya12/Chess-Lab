import { useEffect, useRef, useState } from 'react'
import {
  ALGORITHMS,
  type Algorithm,
  type GraphStats,
  type Resultado,
  type SolveMessage,
  type SolveRequest,
} from './independentSet'

export type SolverStatus = 'idle' | 'running' | 'cancelled' | 'error'

type SolverState = {
  status: SolverStatus
  /** Configuración a la que pertenecen los resultados (ver `configKey`). */
  key: string | null
  running: Algorithm[]
  graph: GraphStats | null
  results: Partial<Record<Algorithm, Resultado>>
}

const INITIAL: SolverState = { status: 'idle', key: null, running: [], graph: null, results: {} }

/** Lanza el problema 1 en un Web Worker y expone su progreso. */
export function useIndependentSetSolver() {
  const workerRef = useRef<Worker | null>(null)
  const [state, setState] = useState<SolverState>(INITIAL)
  const [clock, setClock] = useState({ start: 0, now: 0 })

  // Cronómetro visible mientras se calcula.
  useEffect(() => {
    if (state.status !== 'running') return
    const id = window.setInterval(
      () => setClock((c) => ({ ...c, now: performance.now() })),
      100,
    )
    return () => window.clearInterval(id)
  }, [state.status])

  useEffect(() => () => workerRef.current?.terminate(), [])

  const stopWorker = () => {
    workerRef.current?.terminate()
    workerRef.current = null
  }

  const run = (key: string, request: SolveRequest) => {
    stopWorker()
    const worker = new Worker(new URL('../workers/independentSet.worker.ts', import.meta.url), {
      type: 'module',
    })
    workerRef.current = worker
    const now = performance.now()
    setClock({ start: now, now })

    const running: Algorithm[] = request.modo === 'ambos' ? [...ALGORITHMS] : [request.modo]
    setState((prev) => {
      // Conserva el resultado del otro algoritmo si la configuración no cambió.
      const kept = prev.key === key ? { ...prev.results } : {}
      for (const algorithm of running) delete kept[algorithm]
      return { status: 'running', key, running, graph: prev.key === key ? prev.graph : null, results: kept }
    })

    worker.onmessage = (event: MessageEvent<SolveMessage>) => {
      const message = event.data
      if (message.type === 'grafo') {
        const { nodos, aristas, construccionMs } = message
        setState((s) => ({ ...s, graph: { nodos, aristas, construccionMs } }))
      } else if (message.type === 'resultado') {
        setState((s) => ({
          ...s,
          running: s.running.filter((a) => a !== message.algoritmo),
          results: { ...s.results, [message.algoritmo]: message.resultado },
        }))
      } else {
        stopWorker()
        setState((s) => ({ ...s, status: 'idle', running: [] }))
      }
    }
    worker.onerror = () => {
      stopWorker()
      setState((s) => ({ ...s, status: 'error', running: [] }))
    }
    worker.postMessage(request)
  }

  const cancel = () => {
    stopWorker()
    setState((s) => ({ ...s, status: 'cancelled', running: [] }))
  }

  return { ...state, elapsedMs: clock.now - clock.start, run, cancel }
}
