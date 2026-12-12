# Coloración de grafos · Grafo de las reinas

Se compara un algoritmo **aprobado por la comunidad** (DSATUR) contra **nuestro
algoritmo** (coloración por grupos).

- [`grafo.ts`](grafo.ts): generadores, criterio de DSATUR, validador y cota inferior.
- [`algoritmo_comunidad.ts`](algoritmo_comunidad.ts): DSATUR original (Brélaz, 1979).
- [`coloracion_grafos.ts`](coloracion_grafos.ts): la coloración por grupos.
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
```

El benchmark sobrescribe `benchmark.csv`.

## Entrada y salida

```ts
const grafo = construir_grafo_reinas(8) // o construir_grafo_aleatorio(V, p, semilla)
const r = resolver_por_grupos(grafo) // o resolver_dsatur(grafo)
// r.colores[v], r.numColores, r.tiempoMs
verificar_coloracion(grafo, r.colores) // { valida, conflictos, sinColor }
clique_reinas(grafo, 8).length // cota inferior en reinas (clique_golosa en otros grafos)
```

## Algoritmos

| | DSATUR (comunidad) | Por grupos (nuestro) |
|---|---|---|
| Función | `resolver_dsatur` | `resolver_por_grupos` |
| Decide | Qué color lleva el siguiente vértice | Qué vértices llevan el color actual |
| Retrocede | No | No |
| Garantiza el óptimo | No | No |

### DSATUR

Elige el vértice con mayor saturación (más colores distintos entre sus vecinos);
en empate, mayor grado; en empate, menor índice. Le da el menor color libre.

### Coloración por grupos

Arma un color completo antes de pasar al siguiente. Son **candidatos** los
vértices sin color que no están unidos a ninguno del grupo actual.

1. El primero del grupo es el candidato con **más vecinos sin color**: el más
   conflictivo de lo que queda.
2. Los siguientes son el candidato con **menos vecinos dentro de los candidatos**,
   porque es el que menos opciones descarta. En empate, más vecinos sin color.
3. Cuando no quedan candidatos, se abre el grupo del color siguiente.

Los empates restantes los gana el menor índice. La coloración es válida por
construcción: un vértice solo entra a un grupo si no es vecino de ningún miembro.

## Cota inferior y óptimo demostrado

Los vértices de una clique son todos vecinos entre sí, así que necesitan colores
distintos. `clique_golosa` busca una: empieza en el vértice de mayor grado y
agrega el candidato de mayor grado que sea vecino de todos los elegidos. No
colorea nada; solo sirve para medir.

En el grafo de las reinas la golosa encuentra cliques de 4 o 5 casillas, aunque
una fila ya es una clique de n. Por eso la app y el benchmark usan
`clique_reinas`, que devuelve la mayor entre la fila y la golosa.

Si un resultado usa **tantos colores como la cota**, es óptimo. Si usa más, no
queda demostrado nada: puede que el algoritmo esté lejos o que la cota sea débil.

## Complejidad

Decidir si un grafo admite k colores (k ≥ 3) es **NP-completo**; verificar una
coloración es O(V + E).

| Función | Complejidad |
|---|---|
| `construir_grafo_reinas(n)` | O(n⁴) |
| `construir_grafo_aleatorio(V, p, semilla)` | O(V²) |
| `verificar_coloracion` | O(V + E) |
| `clique_golosa` | O(V² + E) |
| `clique_reinas` | O(V² + E) |
| `resolver_dsatur` | O(V² + E) |
| `resolver_por_grupos` | Peor caso O(V·(V + E)) = O(V³); mejor caso O(V²) |

La coloración por grupos hace V elecciones, una por vértice, y cada una recorre
los candidatos y sus vecinos: O(V + E). El peor caso se da, por ejemplo, en un
grafo completo, y el mejor en un grafo sin aristas. En el grafo de reinas
(V = n², E = O(n³)) queda O(n⁵).

## Resultados

`*` = óptimo demostrado.

### Grafo de reinas

| n | Cota | DSATUR | Por grupos |
|---|---|---|---|
| 5 | 5 | 5* | 5* |
| 6 | 4 | 9 | 8 |
| 7 | 5 | 11 | 9 |
| 8 | 4 | 12 | 10 |
| 9 | 5 | 13 | 11 |
| 10 | 4 | 14 | 13 |

### Grafos aleatorios G(V, p), semillas 1 a 5

45 grafos: V = 30, 50, 70 y p = 0,3, 0,5, 0,7.

| Grupo (15 grafos) | Media DSATUR | Media por grupos | Gana / empata / pierde |
|---|---|---|---|
| V = 30 | 7,80 | 7,93 | 3 / 8 / 4 |
| V = 50 | 11,07 | 11,13 | 3 / 8 / 4 |
| V = 70 | 14,53 | 14,07 | 7 / 6 / 2 |
| **Los 45** | **11,13** | **11,04** | **13 / 22 / 10** |

- En el grafo de reinas la coloración por grupos usa menos colores que DSATUR
  desde n = 6.
- En grafos aleatorios los dos quedan casi iguales: por grupos mejora en los más
  grandes y densos, y empeora un poco en los pequeños y poco densos (con p = 0,3
  gana 1, empata 10 y pierde 4).
- Por grupos es más lento: en los aleatorios tarda de media unas 4 veces más,
  siempre por debajo de unos pocos milisegundos.

**Limitación.** La clique golosa es una cota débil: en el grafo de reinas desde
n = 6 queda por debajo de n, aunque cada fila ya es una clique de tamaño n. En
los 45 grafos aleatorios no demuestra el óptimo en ninguno.

Los tiempos dependen de la máquina; colores y cotas son reproducibles.

## Columnas de `benchmark.csv`

`familia, instancia, n, p, semilla, vertices_V, aristas_E, algoritmo, colores,
cota_inferior, tiempo_ms, optimo_probado`
