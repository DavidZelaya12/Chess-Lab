import { useEffect, useRef, useState } from 'react'
import {
  construir_grafo,
  type Grafo,
  type TipoPieza,
} from '../../../algoritmos/conjunto_independiente/conjunto_independiente.ts'
import { trazar_exacto, type TraceFrame } from './backtrackingTrace'

/** Pasos por segundo; 'max' avanza todo lo posible en cada tic. */
export type TraceSpeed = 1 | 5 | 25 | 150 | 'max'
export const TRACE_SPEEDS: TraceSpeed[] = [1, 5, 25, 150, 'max']

/** Eventos que se guardan para poder retroceder. */
const HISTORY = 400
const TICK_MS = 50
/**
 * Velocidad máxima: tics cortos con poco cálculo cada uno, para que el hilo
 * principal quede libre la mayor parte del tiempo (mouse y animaciones fluidos).
 */
const MAX_TICK_MS = 33
const MAX_BUDGET_MS = 8

export type TraceState = {
  /** Configuración con la que se creó la traza (para descartarla si cambia). */
  key: string | null
  grafo: Grafo | null
  frames: TraceFrame[]
  index: number
  playing: boolean
  done: boolean
}

const IDLE: TraceState = { key: null, grafo: null, frames: [], index: -1, playing: false, done: false }

/** Reproductor del paso a paso de nuestro algoritmo. */
export function useTracePlayer() {
  const [state, setState] = useState<TraceState>(IDLE)
  const [speed, setSpeed] = useState<TraceSpeed>(5)
  // Copia de lectura para los manejadores: el generador no puede ir dentro de un setState.
  const stateRef = useRef(state)
  const generator = useRef<Generator<TraceFrame, void, undefined> | null>(null)

  const commit = (next: TraceState) => {
    stateRef.current = next
    setState(next)
  }

  /** Avanza `count` eventos (o durante `budgetMs`), primero por el historial. */
  const advance = (count: number, budgetMs?: number) => {
    const current = stateRef.current
    if (!current.grafo) return
    if (current.index < current.frames.length - 1) {
      // En velocidad máxima se sale del historial de una vez.
      const jump = budgetMs !== undefined ? current.frames.length : count
      commit({ ...current, index: Math.min(current.frames.length - 1, current.index + jump) })
      return
    }
    if (current.done || !generator.current) return

    const fresh: TraceFrame[] = []
    let done = false
    const start = performance.now()
    for (let i = 0; budgetMs !== undefined ? performance.now() - start < budgetMs : i < count; i++) {
      const step = generator.current.next()
      if (step.done) {
        done = true
        break
      }
      fresh.push(step.value)
    }
    const frames = [...current.frames, ...fresh.slice(-HISTORY)].slice(-HISTORY)
    commit({ ...current, frames, index: frames.length - 1, done, playing: current.playing && !done })
  }

  const advanceRef = useRef(advance)
  useEffect(() => {
    advanceRef.current = advance
  })

  useEffect(() => {
    if (!state.playing) return
    const interval = speed === 'max' ? MAX_TICK_MS : Math.max(TICK_MS, 1000 / speed)
    const perTick = speed === 'max' ? 0 : Math.max(1, Math.round((speed * interval) / 1000))
    const timer = setInterval(
      () => (speed === 'max' ? advanceRef.current(0, MAX_BUDGET_MS) : advanceRef.current(perTick)),
      interval,
    )
    return () => clearInterval(timer)
  }, [state.playing, speed])

  return {
    state,
    speed,
    setSpeed,
    frame: state.frames[state.index] ?? null,
    canGoBack: state.index > 0,
    start(key: string, n: number, piezas: TipoPieza[]) {
      const grafo = construir_grafo(n, piezas)
      generator.current = trazar_exacto(grafo)
      commit({ ...IDLE, key, grafo, playing: true })
      advance(1)
    },
    toggle() {
      const current = stateRef.current
      if (current.done && current.index === current.frames.length - 1) return
      commit({ ...current, playing: !current.playing })
    },
    next() {
      commit({ ...stateRef.current, playing: false })
      advance(1)
    },
    previous() {
      const current = stateRef.current
      commit({ ...current, playing: false, index: Math.max(0, current.index - 1) })
    },
    stop() {
      generator.current = null
      commit(IDLE)
    },
  }
}
