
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
- Cantidad de ramas descartadas.
- Estado de la búsqueda: completa o `POSPUESTA`.

Si no hay destinos, la ruta es `[inicio, inicio]` y su distancia es 0. Si se alcanza el límite de ejecución, se devuelve una ruta válida, pero no se garantiza que sea óptima.

## Modelo

Cada casilla seleccionada representa un vértice. Entre cada par de vértices existe una arista cuyo peso corresponde a la distancia Manhattan:

`d(A,B) = |filaA - filaB| + |columnaA - columnaB|`

Para `n` destinos:
- Vértices: `V = n + 1`, incluyendo el inicio.
- Aristas: `n(n + 1)/2`.
- Objetivo: minimizar el costo del recorrido cerrado.

| Tablero | Casillas |
|---|---:|
| 6×6 | 36 |
| 7×7 | 49 |
| 8×8 | 64 |
| 9×9 | 81 |
| 10×10 | 100 |

## Algoritmos

Ambos algoritmos utilizan Backtracking. La diferencia está en las técnicas que emplean para explorar las rutas.

| | Comunidad | Nuestro |
|---|---|---|
| Archivo | `algoritmo_comunidad.ts` | `viajante_de_comercio.ts` |
| Enfoque | Backtracking con Ramificación y Poda | Backtracking exhaustivo |
| Estrategia | Descarta ramas que no pueden mejorar la solución. | Explora todas las permutaciones. |
| Poda | Sí, mediante cota MST. | No utiliza poda. |
| Heurísticas | Vecino más cercano y ordenamiento de candidatos. | Ninguna. |
| Programación dinámica | No. | No. |
| Caché de subconjuntos | No. | No. |
| Peor caso | O(n² · n!) | O(n · n!) |

### Algoritmo de la comunidad

Utiliza Backtracking con Ramificación y Poda.

Primero construye una solución inicial mediante vecino más cercano. Después ordena los destinos candidatos según su distancia para intentar primero las conexiones más cortas.

Para reducir la búsqueda calcula una cota inferior basada en un Árbol de Expansión Mínima (MST).

La cota considera:
1. El costo acumulado.
2. La conexión mínima desde la posición actual hasta un destino pendiente.
3. El costo del MST de los destinos pendientes.
4. La conexión mínima desde un destino pendiente hasta el inicio.

Si esta estimación ya no puede mejorar la mejor ruta encontrada, descarta la rama.

El MST se calcula mediante Prim. No se almacenan resultados de subconjuntos ni se utilizan tablas de programación dinámica.

### Nuestro algoritmo

Utiliza Backtracking exhaustivo.

Prueba cada destino que todavía no ha sido visitado, agrega el destino a la ruta, continúa recursivamente y después retrocede para probar otra alternativa.

Cuando visita todos los destinos, cierra el recorrido y compara su distancia con la mejor solución encontrada.

No utiliza:
- Poda.
- Heurísticas.
- Programación dinámica.
- Caché de subconjuntos.
- Ordenamiento de candidatos.

Su objetivo es explorar todas las permutaciones posibles y demostrar el costo de una búsqueda exhaustiva.

## Funciones principales

| Función | Archivo | Complejidad |
|---|---|---|
| `distancia_manhattan` | `tsp.ts` | O(1) |
| `coordenadas_casilla` | `tsp.ts` | O(1) |
| `nombre_casilla` | `tsp.ts` | O(1) |
| `validar_instancia` | `tsp.ts` | O(n) esperado |
| `calcular_distancia_ruta` | `tsp.ts` | O(n) |
| `verificar_resultado` | `tsp.ts` | O(n) esperado |
| `construir_matriz_adyacencia` | Ambos algoritmos | O(V²) |
| `calcular_mst` | `algoritmo_comunidad.ts` | O(n²) |
| `calcular_cota_inferior` | `algoritmo_comunidad.ts` | O(n²) |
| `explorar` | `algoritmo_comunidad.ts` | O(n² · n!) global |
| `resolver_backtracking_comunidad` | `algoritmo_comunidad.ts` | O(n² · n!) |
| `explorar` | `viajante_de_comercio.ts` | O(n · n!) global |
| `resolver_backtracking_exhaustivo` | `viajante_de_comercio.ts` | O(n · n!) |

Las complejidades corresponden al peor caso. La comunidad puede reducir considerablemente el trabajo real mediante las podas, aunque no tiene garantizada una complejidad asintótica menor.

Ambos algoritmos utilizan matrices de adyacencia y requieren O(n²) de espacio auxiliar.

## Verificación

`verificar_resultado` comprueba que la ruta:
- Comience y termine en el inicio.
- Visite todos los destinos exactamente una vez.
- No contenga casillas inválidas ni destinos repetidos.
- Informe la distancia correcta.

Una ruta válida no implica que sea óptima. La optimalidad se garantiza únicamente cuando la búsqueda termina.

Las pruebas automatizadas comprueban:
- Conversión de coordenadas y distancia Manhattan.
- Validaciones de las instancias.
- Validez de las rutas.
- Coincidencia de resultados óptimos.
- Funcionamiento de la poda MST.
- Exploración exhaustiva de nuestro algoritmo.
- Comportamiento al alcanzar el límite de tiempo.

## Experimentación

Ejecutar desde `algoritmos/`:

```bash
npm run test:tsp
npm run benchmark:tsp
```

El benchmark utiliza las mismas instancias para ambos algoritmos.

| Parámetro | Configuración |
|---|---:|
| Tableros | 6×6 a 10×10 |
| Destinos | 0 a 12 |
| Semilla | 2026 |
| Instancias por combinación | 3 |
| Combinaciones | 65 |
| Instancias totales | 195 |
| Ejecuciones de algoritmos | 390 |
| Límite por ejecución | 500 ms |

Las tres instancias de cada combinación se generan consecutivamente mediante un generador pseudoaleatorio determinista. Cada instancia se entrega a ambos algoritmos.

El orden de ejecución se alterna para reducir el sesgo de ejecutar siempre el mismo algoritmo primero.

Si una ejecución supera los 500 ms, se registra como incompleta. Su ruta es válida, pero no se garantiza que sea óptima.

### Resultados del benchmark

- Instancias evaluadas: 195.
- Ejecuciones de la comunidad completas: 195.
- Ejecuciones nuestras completas: 150.
- Ejecuciones nuestras pospuestas: 45.
- Comparaciones con ambos óptimos demostrados: 150.
- Resultados coincidentes: 150/150.

Las 45 ejecuciones pospuestas de nuestro algoritmo corresponden a instancias de 10, 11 y 12 destinos.

La comunidad completó las 195 instancias dentro del límite establecido. Su mayor tiempo observado en la consola fue de aproximadamente 8.2 ms.

### Análisis

Los resultados muestran una diferencia considerable entre ambos algoritmos.

Nuestro algoritmo comienza a incrementar considerablemente su tiempo de ejecución al aumentar los destinos, debido a que explora todas las permutaciones posibles.

El algoritmo de la comunidad reduce la cantidad de alternativas mediante Ramificación y Poda. La cota inferior MST permite descartar recorridos que no pueden mejorar la mejor solución conocida.

Ambos algoritmos encontraron exactamente la misma distancia óptima en las 150 instancias en las que los dos terminaron.

En las 45 instancias restantes, nuestro algoritmo alcanzó el límite de tiempo y no pudo demostrar el óptimo.

Los contadores `pasos` representan llamadas recursivas, pero no contabilizan todo el trabajo interno del cálculo MST. Por ello, no deben interpretarse como unidades equivalentes de trabajo entre ambos algoritmos.

Los resultados corresponden a las instancias y al equipo utilizados. No constituyen una garantía de rendimiento para cualquier distribución de destinos.

## Archivos

- `tsp.ts`: modelo, distancias y validaciones.
- `algoritmo_comunidad.ts`: Backtracking con Ramificación y Poda.
- `viajante_de_comercio.ts`: Backtracking exhaustivo.
- `pruebas.test.ts`: pruebas automatizadas.
- `benchmark.ts`: generación de instancias y comparación.
- `benchmark.csv`: resultados detallados.
