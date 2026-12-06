# Coloración de grafos · Grafo de las reinas

Se compara un algoritmo **aprobado por la comunidad** (DSATUR) contra **nuestro
algoritmo** (DSATUR-BA, DSATUR con retroceso acotado) y su variante de ajedrez.

- [`grafo.ts`](grafo.ts): generadores, criterio de selección y validador.
- [`algoritmo_comunidad.ts`](algoritmo_comunidad.ts): DSATUR original (Brélaz, 1979).
- [`coloracion_grafos.ts`](coloracion_grafos.ts): DSATUR-BA y la variante n-reinas.
- [`benchmark.ts`](benchmark.ts): los experimentos.
- [`pruebas.test.ts`](pruebas.test.ts): las pruebas.

## Pregunta

¿Cuál es el menor número de colores para pintar los vértices de un grafo sin que
dos vecinos compartan color? En el **grafo de las reinas** n×n hay un vértice por
casilla y una arista si una reina ataca de una casilla a la otra. Cada color es
entonces un grupo de reinas que no se atacan.

## Cómo correrlo

Desde `algoritmos/` (Node 22.18+, sin instalar nada):

```
npm run test:coloracion
npm run benchmark:coloracion
npm run benchmark:coloracion -- --L=1000,20000,100000
```

`L` es el presupuesto de nodos (por defecto 20000). Se pueden dar varios,
separados por comas. En cada corrida DSATUR-BA y la variante usan el mismo `L`.
El benchmark sobrescribe `benchmark.csv`.

## Entrada y salida

```ts
const grafo = construir_grafo_reinas(8) // o construir_grafo_aleatorio(V, p, semilla)
const r = resolver_dsatur_ba(grafo, { limiteNodos: 20000 })
// r.colores[v], r.numColores, r.tiempoMs, r.pasos,
// r.cotaInferior, r.demostracion, r.alcance
verificar_coloracion(grafo, r.colores) // { valida, conflictos, sinColor }
```

## Algoritmos

| | DSATUR (comunidad) | DSATUR-BA (nuestro) | Variante n-reinas |
|---|---|---|---|
| Función | `resolver_dsatur` | `resolver_dsatur_ba` | `resolver_reinas_ba` |
| Idea | Voraz por saturación | Clique inicial + retroceso con presupuesto L | El color 1 es una solución de n reinas, luego retroceso |
| Puede demostrar el óptimo | No | Sí | Solo si alcanza la cota |
| Sirve para | Cualquier grafo | Cualquier grafo | Grafos de reinas |

**Selección de vértice (los tres):** mayor saturación; en empate, mayor grado en
el grafo completo; en empate, menor índice.

### DSATUR-BA

1. Clique golosa `Q`: cota inferior `LB = |Q|`.
2. DSATUR original: cota superior.
3. Se fijan los colores `1..|Q|` en `Q`.
4. Retroceso: en cada nodo se prueban los colores usados y como mucho uno nuevo,
   siempre menores que la mejor solución. Se corta al agotar `L`.

Además, un nodo deja de probar colores si la mejor solución ya bajó hasta los
colores que ese nodo usa: ninguna de sus ramas puede mejorarla.

### Cuándo está demostrado el óptimo

| `demostracion` | Significado |
|---|---|
| `mejor_igual_LB` | La solución alcanza la cota inferior |
| `busqueda_agotada` | Se recorrió todo el árbol sin agotar `L` |
| `no_demostrado` | Se acabó el presupuesto (DSATUR siempre queda aquí) |

En la variante, `busqueda_agotada` va con `alcance = reinas_fijas`: no hay nada
mejor **que contenga esa solución de n reinas**, pero podría haberlo sin ella.
Por eso el CSV marca `optimo_probado = false`.

## Complejidad

Decidir si un grafo admite k colores (k ≥ 3) es **NP-completo**; verificar una
coloración es O(V + E).

| Función | Complejidad |
|---|---|
| `construir_grafo_reinas(n)` | O(n⁴) |
| `construir_grafo_aleatorio(V, p, semilla)` | O(V²) |
| `verificar_coloracion` | O(V + E) |
| `resolver_dsatur` | O(V² + E) |
| `clique_golosa` | O(V² + E) |
| `resolver_n_reinas` | O(n!) |
| `resolver_dsatur_ba` | O(V² + L·V); con L = ∞ es exacto y exponencial |

En DSATUR-BA la preparación cuesta O(V² + E) = O(V²) y cada uno de los L nodos
cuesta O(V): elegir vértice, recorrer los colores y pintar o despintar. En el
grafo de reinas (V = n²) queda O(n⁴ + L·n²).

## Resultados (L = 20000)

`*` = óptimo demostrado para todo el grafo.

| n | LB | DSATUR | DSATUR-BA | Variante n-reinas |
|---|---|---|---|---|
| 5 | 5 | 5 | 5* | 5* |
| 6 | 4 | 9 | 7* | 7 (agotada, reinas fijas) |
| 7 | 5 | 11 | 8 | 7 (agotada, reinas fijas) |
| 8 | 4 | 12 | 10 | 10 |
| 9 | 5 | 13 | 11 | 11 |
| 10 | 4 | 14 | 14 | 13 |

- En los 45 grafos aleatorios, DSATUR usa 11,1 colores de media y DSATUR-BA 10,0.
  DSATUR-BA demuestra el óptimo en 31.
- Sin clique inicial (`usarClique: false`) DSATUR-BA da 7, 8, 10 y 11 colores en
  n = 6..9; las pruebas lo comprueban.

**Limitación.** La clique golosa es una cota débil en el grafo de reinas: desde
n = 6 queda por debajo de n, aunque cada fila ya es una clique de tamaño n. Por
eso en esos tableros casi nunca se demuestra el óptimo con `mejor_igual_LB`.

Los tiempos dependen de la máquina; colores y nodos son reproducibles.

## Columnas de `benchmark.csv`

`familia, instancia, n, p, semilla, vertices_V, aristas_E, L, algoritmo, colores,
tiempo_ms, nodos, cota_inferior, optimo_probado, demostracion, alcance`
