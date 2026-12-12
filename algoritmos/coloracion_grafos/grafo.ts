export interface Grafo {
  vecinos: number[][]
  aristas: number
}

export interface ResultadoColoracion {
  colores: number[]
  numColores: number
  tiempoMs: number
}

export interface VerificacionColoracion {
  valida: boolean
  conflictos: [number, number][]
  sinColor: number[]
}

export function construir_grafo(V: number, aristas: [number, number][]): Grafo {
  const conjuntos = Array.from({ length: V }, () => new Set<number>())
  for (const [u, v] of aristas) {
    if (u === v) continue
    conjuntos[u].add(v)
    conjuntos[v].add(u)
  }
  const vecinos = conjuntos.map((c) => [...c].sort((a, b) => a - b))
  const total = vecinos.reduce((suma, lista) => suma + lista.length, 0)
  return { vecinos, aristas: total / 2 }
}

export function construir_grafo_reinas(n: number): Grafo {
  const aristas: [number, number][] = []
  for (let u = 0; u < n * n; u++) {
    for (let v = u + 1; v < n * n; v++) {
      if (se_atacan(u, v, n)) aristas.push([u, v])
    }
  }
  return construir_grafo(n * n, aristas)
}

function se_atacan(a: number, b: number, n: number): boolean {
  const df = Math.abs(Math.floor(a / n) - Math.floor(b / n))
  const dc = Math.abs((a % n) - (b % n))
  return a !== b && (df === 0 || dc === 0 || df === dc)
}

export function construir_grafo_aleatorio(V: number, p: number, semilla: number): Grafo {
  const aleatorio = crear_aleatorio(semilla)
  const aristas: [number, number][] = []
  for (let u = 0; u < V; u++) {
    for (let v = u + 1; v < V; v++) {
      if (aleatorio() < p) aristas.push([u, v])
    }
  }
  return construir_grafo(V, aristas)
}

function crear_aleatorio(semilla: number): () => number {
  let estado = semilla >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Estado {
  colores: number[]
  sinColorear: number
  usos: Int32Array[]
  saturacion: Int32Array
}

export function crear_estado(grafo: Grafo): Estado {
  const V = grafo.vecinos.length
  return {
    colores: new Array<number>(V).fill(0),
    sinColorear: V,
    usos: Array.from({ length: V }, () => new Int32Array(V + 2)),
    saturacion: new Int32Array(V),
  }
}

export function pintar(grafo: Grafo, estado: Estado, v: number, color: number): void {
  estado.colores[v] = color
  estado.sinColorear--
  for (const w of grafo.vecinos[v]) {
    if (estado.usos[w][color]++ === 0) estado.saturacion[w]++
  }
}

export function seleccionar_vertice(grafo: Grafo, estado: Estado): number {
  const { colores, saturacion } = estado
  let elegido = -1
  for (let v = 0; v < colores.length; v++) {
    if (colores[v] !== 0) continue
    if (
      elegido === -1 ||
      saturacion[v] > saturacion[elegido] ||
      (saturacion[v] === saturacion[elegido] &&
        grafo.vecinos[v].length > grafo.vecinos[elegido].length)
    ) {
      elegido = v
    }
  }
  return elegido
}

export function contar_colores(colores: number[]): number {
  return new Set(colores).size
}

export function verificar_coloracion(grafo: Grafo, colores: number[]): VerificacionColoracion {
  const conflictos: [number, number][] = []
  const sinColor: number[] = []
  grafo.vecinos.forEach((lista, u) => {
    if (!Number.isInteger(colores[u]) || colores[u] < 1) {
      sinColor.push(u)
      return
    }
    for (const v of lista) {
      if (u < v && colores[u] === colores[v]) conflictos.push([u, v])
    }
  })
  return { valida: conflictos.length === 0 && sinColor.length === 0, conflictos, sinColor }
}

export function clique_golosa(grafo: Grafo): number[] {
  const grado = (v: number) => grafo.vecinos[v].length
  const clique: number[] = []
  let candidatos = grafo.vecinos.map((_, v) => v)
  while (candidatos.length > 0) {
    let elegido = candidatos[0]
    for (const v of candidatos) if (grado(v) > grado(elegido)) elegido = v
    clique.push(elegido)
    const adyacentes = new Set(grafo.vecinos[elegido])
    candidatos = candidatos.filter((v) => adyacentes.has(v))
  }
  return clique
}

/**
 * Cota inferior para el grafo de las reinas n×n: las n casillas de una fila se
 * atacan entre sí, así que ninguna coloración usa menos de n colores. Devuelve
 * la clique más grande entre esa fila y la golosa.
 */
export function clique_reinas(grafo: Grafo, n: number): number[] {
  const fila = Array.from({ length: n }, (_, columna) => columna)
  const golosa = clique_golosa(grafo)
  return golosa.length > fila.length ? golosa : fila
}
