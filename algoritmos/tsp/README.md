
# Problema 3 · Problema del Viajante de Comercio (TSP)

## Pregunta
Dadas varias ubicaciones y las distancias entre ellas, encontrar la ruta de menor costo que visita cada destino exactamente una vez y regresa al punto inicial.

El tablero representa las ubicaciones. No se simulan movimientos de piezas: se utiliza la distancia Manhattan.

## Entrada y salida

**Entrada**
- Tablero de 6×6 hasta 10×10.
- Una casilla inicial.
- De 0 a 12 destinos distintos del inicio.

**Salida**
- Ruta cerrada que visita todos los destinos.
- Distancia total.
- Tiempo de ejecución y pasos registrados.
- Podas realizadas por nuestro algoritmo.
- Estado de la búsqueda: completa o `POSPUESTA`.

Si no hay destinos, la ruta es `[inicio, inicio]` y su distancia es 0. Si se alcanza el límite de ejecución, se devuelve una ruta válida, pero no se garantiza que sea óptima.

## Modelo

Cada casilla seleccionada es un vértice. Entre cada par de vértices existe una arista cuyo peso es la distancia Manhattan:

`d(A,B) = |filaA - filaB| + |columnaA - columnaB|`

Para `n` destinos:
- Vértices: `n + 1`, incluyendo el inicio.
- Aristas: `n(n + 1)/2`, porque el grafo es completo y no dirigido.
- Objetivo: minimizar el costo del recorrido cerrado.

| Tablero | Casillas |
|---|---:|
| 6×6 | 36 |
| 7×7 | 49 |
| 8×8 | 64 |
| 9×9 | 81 |
| 10×10 | 100 |

## Algoritmos

| | Comunidad | Nuestro |
|---|---|---|
| Archivo | `algoritmo_comunidad.ts` | `viajante_de_comercio.ts` |
| Algoritmo | Held-Karp | Ramificación y Poda |
| Estrategia | Programación dinámica por subconjuntos. | Búsqueda recursiva de órdenes de visita y descarte de ramas. |
| Peor caso | `O(n² · 2ⁿ)` | `O(n · n!)` |
| Garantía | Óptimo si completa la búsqueda. | Óptimo si completa la búsqueda. |

### Held-Karp
Utiliza programación dinámica para guardar el menor costo de visitar un subconjunto de destinos y terminar en un destino específico. Reutiliza esos resultados para evitar recalcular subproblemas y reconstruye la ruta óptima al finalizar.

Referencia: Held y Karp (1962), *A Dynamic Programming Approach to Sequencing Problems*.

### Nuestro algoritmo
Explora diferentes órdenes de visita mediante recursividad. Ordena las alternativas por costo de arista para probar primero las más económicas. Cuando encuentra una ruta completa, la compara con la mejor solución conocida. Utiliza una cota inferior para descartar ramas que no pueden mejorar esa solución.

No utiliza las tablas, recurrencias ni la programación dinámica de Held-Karp. Ambos algoritmos comparten únicamente el modelo, las validaciones y la definición de distancia.

## Funciones principales

| Función | Archivo | Complejidad |
|---|---|---|
| `distancia_manhattan` | `tsp.ts` | `O(1)` |
| `coordenadas_casilla` | `tsp.ts` | `O(1)` |
| `nombre_casilla` | `tsp.ts` | `O(1)` |
| `validar_instancia` | `tsp.ts` | `O(n)` esperado |
| `calcular_distancia_ruta` | `tsp.ts` | `O(n)` |
| `verificar_resultado` | `tsp.ts` | `O(n)` esperado |
| `resolver_held_karp` | `algoritmo_comunidad.ts` | `O(n² · 2ⁿ)` |
| `costo_arista_propia` | `viajante_de_comercio.ts` | `O(1)` |
| `explorar` | `viajante_de_comercio.ts` | `O(n · n!)` en el peor caso |
| `resolver_ramificacion_poda` | `viajante_de_comercio.ts` | `O(n · n!)` en el peor caso |

La complejidad depende de `n`, la cantidad de destinos. El tamaño del tablero determina las casillas disponibles y las distancias, pero no aumenta directamente el número de estados de Held-Karp ni la cantidad de destinos explorados.

## Verificación

`verificar_resultado` comprueba que la ruta:
- Comience y termine en el inicio.
- Visite todos los destinos exactamente una vez.
- No contenga casillas inválidas ni destinos repetidos.
- Informe la distancia correcta.

Una ruta válida no implica que sea óptima. La optimalidad se garantiza únicamente cuando la búsqueda termina.

## Experimentación

Ejecutar desde `algoritmos/`:

```bash
npm run test:tsp
node --experimental-strip-types tsp/benchmark.ts
```

El benchmark compara ambos algoritmos con las mismas instancias.

| Parámetro | Configuración |
|---|---:|
| Tableros | 6×6 a 10×10 |
| Destinos | 0 a 12 |
| Semillas | 3 |
| Repeticiones por instancia | 3 |
| Límite por ejecución | 25 segundos |
| Instancias únicas | 195 |
| Ejecuciones previstas | 1,170 |
| Comparaciones previstas | 585 |

Si una ejecución supera los 25 segundos, se registra como `POSPUESTA` y se omiten las repeticiones restantes de ese algoritmo para esa instancia. Las medianas se calculan solo con ejecuciones que completaron la búsqueda.

### Resultados del benchmark

- Ejecuciones realizadas: **1,170**.
- Óptimos demostrados: **1,170**.
- Ejecuciones pospuestas: **0**.
- Rutas válidas: **1,170**.
- Comparaciones completas: **585**.
- Resultados coincidentes: **585/585**.

Medianas con 12 destinos:

| Tablero | Held-Karp | Ramificación y Poda |
|---|---:|---:|
| 6×6 | 22.740 ms | 201.305 ms |
| 7×7 | 22.360 ms | 850.591 ms |
| 8×8 | 22.632 ms | 420.621 ms |
| 9×9 | 22.486 ms | 978.605 ms |
| 10×10 | 22.491 ms | 606.317 ms |

### Análisis
Ambos algoritmos encontraron la misma distancia óptima en todas las comparaciones. Held-Karp presentó menores medianas con 8 a 12 destinos. Nuestro algoritmo puede ser competitivo en instancias pequeñas, pero su búsqueda puede crecer considerablemente al aumentar los destinos.

El tamaño del tablero no determina por sí solo el tiempo: la distribución de las ubicaciones influye en las podas de nuestro algoritmo. Los tiempos corresponden al equipo y las instancias utilizadas; no representan una garantía para todos los casos.

## Archivos
- `tsp.ts`: modelo, distancias y validaciones.
- `algoritmo_comunidad.ts`: Held-Karp.
- `viajante_de_comercio.ts`: Ramificación y Poda.
- `pruebas.test.ts`: pruebas automatizadas.
- `benchmark.ts`: ejecución y comparación.
- `benchmark.csv`: resultados detallados.
