const integer = new Intl.NumberFormat('es-ES')
const decimal2 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2, minimumFractionDigits: 2 })
const decimal1 = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 })

export function formatInt(value: number): string {
  return integer.format(value)
}

/** Duración legible: 0,42 ms · 37 ms · 2,1 s. */
export function formatMs(ms: number): string {
  if (ms < 10) return `${decimal2.format(ms)} ms`
  if (ms < 1000) return `${integer.format(Math.round(ms))} ms`
  return `${decimal1.format(ms / 1000)} s`
}

export function formatRatio(value: number): string {
  return decimal2.format(value)
}

const compact = new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 })

/** Enteros grandes abreviados (1,5 M) para que quepan en métricas estrechas. */
export function formatCount(value: number): string {
  return value >= 100_000 ? compact.format(value) : integer.format(value)
}
