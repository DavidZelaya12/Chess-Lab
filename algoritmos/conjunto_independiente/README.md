# Problema 1 · Máximo de piezas sin ataques

> Sección 2 del informe (*Problemas seleccionados*). Se compara un algoritmo
> **aprobado por la comunidad** contra **nuestro algoritmo**:
>
> - [`algoritmo_comunidad.ts`](algoritmo_comunidad.ts): clique máximo de Tomita y Seki (MCQ).
> - [`conjunto_independiente.ts`](conjunto_independiente.ts): el modelo, nuestro algoritmo y la verificación.
> - [`benchmark.ts`](benchmark.ts): los experimentos.

## Pregunta

Dado un tablero y un set de piezas, ¿cuál es el **máximo de piezas** que se
pueden colocar sin que ninguna ataque a otra?

## Entrada y salida

**Entrada**

- Tablero de n×n (por defecto 8×8; la app permite de 4×4 a 10×10).
- Un set limitado y mezclado de piezas: reyes, reinas, torres, alfiles y
  caballos, por ejemplo entre 10 y 16.
  - No se usan peones: su ataque no es simétrico y complica el modelo.

**Salida**

- Número máximo de piezas colocables y sus posiciones.
- Tiempo de ejecución de cada algoritmo.
- Comparación: si los dos algoritmos coinciden y cuántas veces más rápido es
  uno que otro.

## Modelo

| Elemento | Definición |
|---|---|
| Nodo | Cada par (pieza, casilla), p. ej. “reina #2 en e4”. |
| Arista | Dos nodos no pueden estar juntos en la solución: misma pieza, misma casilla, o una de las dos piezas ataca la casilla de la otra. Se revisan **ambas direcciones**, porque una reina puede no atacar a un caballo que sí la ataca a ella. |
| Arista de simetría | Entre dos piezas del mismo tipo, la de menor índice va en la casilla menor. No cambia el máximo, porque cualquier solución se puede renumerar, y evita que la misma colocación aparezca r! veces con r piezas iguales. |
| Solución | Un **conjunto independiente** del grafo. Su tamaño es el número de piezas colocadas. |

**Simplificación (declarada en el informe):** se ignora el bloqueo de línea de
visión. Cada pieza ataca todo su patrón aunque haya otra pieza en medio.

**Tamaño del grafo:**

- Con P piezas hay V = P·n² nodos.
- Ejemplo con el set por defecto (13 piezas en 8×8): 832 nodos y 139 098 aristas.

Los dos algoritmos reciben **el mismo grafo**, construido por `construir_grafo`.

## Algoritmos

| | Algoritmo de la comunidad | Nuestro algoritmo |
|---|---|---|
| Función | `resolver_comunidad` | `resolver_exacto` |
| Idea | Clique máximo del grafo complemento: un conjunto independiente de G es un clique de Ḡ. Ramificación y poda con cota por coloreo. | Backtracking por pieza: cada pieza se pone en una casilla libre y sin conflicto, o se omite. Poda si colocadas + restantes ≤ mejor. |
| Qué sabe del problema | Nada: trabaja sobre un grafo genérico | Que los nodos vienen de piezas y casillas |
| Peor caso | O(2^V) | O((n²+1)^P) |
| Garantía | Óptimo | Óptimo |

### Algoritmo de la comunidad: MCQ de Tomita y Seki

- **Tomita y Seki (2003)**, *An efficient branch-and-bound algorithm for
  finding a maximum clique*, DMTCS 2003, LNCS 2731. Es el algoritmo MCQ.
- **Bron y Kerbosch (1973)**, *Algorithm 457: finding all cliques of an
  undirected graph*, Communications of the ACM 16(9). MCQ desciende de él:
  conserva la recursión sobre R (clique) y P (candidatos).
- **San Segundo, Rodríguez-Losada y Jiménez (2011)**, *An exact bit-parallel
  algorithm for the maximum clique problem*, Computers & Operations Research
  38(2). La implementación usa sus conjuntos de bits.

Funciona así:

1. Colorea los candidatos de forma voraz. Un clique usa a lo sumo un nodo de
   cada color, así que si |R| + colores ≤ mejor, la rama se descarta.
2. Recorre los candidatos de mayor a menor color, como en el paper.
3. Usa como orden inicial el de los nodos (por pieza y casilla); el paper lo
   deja como parámetro.

En un mini benchmark de 16 instancias, este orden terminó las 16, mientras que
el orden por grado del paper se cortó en 8.

**Por qué no Bron–Kerbosch puro.** Fue la primera opción. Con el pivote de
Tomita (2006), en 8×8 se cortaba casi siempre a los 30 s, aun con la poda de
Carraghan y Pardalos. El motivo es que enumera conjuntos maximales en lugar de
acotar el máximo. MCQ es su sucesor directo para el problema de máximo.

### Nuestro algoritmo: backtracking por piezas

La diferencia con el de la comunidad es que **ramifica por pieza, no por
nodo**. Usa ideas que un algoritmo genérico no puede aplicar:

1. **Orden.** Se exploran primero las piezas con más conflictos (reinas antes
   que reyes). Así la poda actúa antes.
2. **Ruptura de simetría completa.** Las piezas iguales van en casillas
   crecientes, como en la arista de simetría. Además, si se omite una pieza,
   también se omiten las siguientes de su tipo. Esa segunda regla no se puede
   expresar con aristas, así que el algoritmo de la comunidad no la tiene.
3. **Poda reforzada.** Además de *colocadas + restantes ≤ mejor*, por cada tipo
   se toma min(piezas restantes de ese tipo, casillas todavía disponibles para
   ese tipo).
4. **Contador de conflictos por nodo.** Permite saber en O(1) si una casilla
   sigue disponible para una pieza.

## Verificación de una solución del usuario

`verificar` compara cada par de piezas colocadas: **O(k²)**, que es polinomial.
Solo revisa las reglas del tablero, no la arista de simetría, que es parte del
modelo. La app la usa en vivo mientras el usuario coloca piezas a mano. El
benchmark la aplica a las dos soluciones de cada corrida.

## Complejidad teórica

Conjunto independiente es **NP-completo** en su versión de decisión (¿caben k
piezas?). Verificar una propuesta es fácil, porque se hace en O(k²). Encontrar
el máximo no tiene algoritmo polinomial conocido: los dos algoritmos son
exponenciales en el peor caso. La diferencia está en cuánto del árbol consiguen
podar.

## Funciones

| Función | Archivo | Qué hace | Complejidad |
|---|---|---|---|
| `construir_grafo(n, piezas)` | `conjunto_independiente.ts` | Genera nodos y aristas | O(V²) |
| `verificar(solucion, n)` | `conjunto_independiente.ts` | Valida una colocación | O(k²) |
| `resolver_comunidad(grafo, { limiteMs })` | `algoritmo_comunidad.ts` | Clique máximo (MCQ) | O(2^V) |
| `resolver_exacto(grafo, { limiteMs })` | `conjunto_independiente.ts` | Nuestro algoritmo | O((n²+1)^P) |

Las casillas se numeran `casilla = fila·n + columna`, con la fila 0 arriba. En
8×8, la casilla 0 es a8 y la 63 es h1; `nombre_casilla` hace la conversión.

## Experimentación (`benchmark.ts`)

**Cómo correrlo.** Desde la raíz del repositorio (Node 22.18+ ejecuta TypeScript
directamente). Tarda unos 3 minutos.

```
node algoritmos/conjunto_independiente/benchmark.ts
```

**Qué mide.**

- Corre los dos algoritmos sobre tableros de 4, 6, 8 y 10, con sets de 6, 10,
  13 y 16 piezas y 5 repeticiones de cada combinación: 80 corridas.
- Las instancias salen de un generador con semilla fija (2026), así que el CSV
  es reproducible.
- Cada algoritmo tiene un límite de 10 s por corrida.
- Cada solución se valida con `verificar`.
- Si los dos algoritmos terminan, el benchmark exige que coloquen el mismo
  número de piezas.

**Resultado.** [`benchmark.csv`](benchmark.csv) tiene una fila por corrida:

- tamaño del tablero y del set;
- V y E del grafo;
- piezas, tiempo, llamadas y si terminó, para cada algoritmo;
- `aceleracion`: tiempo de la comunidad / tiempo del nuestro. Si es menor que
  1, ganó el de la comunidad.

### Resumen de la corrida incluida

La tabla muestra el tiempo medio, las corridas terminadas de 5 y la aceleración
mediana.

| n | P | Comunidad | Nuestro | Aceleración |
|---|---|---|---|---|
| 4 | 10 | 1,1 ms (5/5) | 6,9 ms (5/5) | 0,17× |
| 6 | 10 | 84 ms (5/5) | 31 ms (5/5) | 4,6× |
| 6 | 16 | 3,8 s (5/5) | 203 ms (5/5) | 21× |
| 8 | 10 | 4,8 ms (5/5) | 6,9 ms (5/5) | 3,4× |
| 8 | 13 | 8,0 s (1/5) | 3,3 s (5/5) | 2,2× |
| 8 | 16 | 8,5 s (1/5) | 7,2 s (2/5) | 1,0× |
| 10 | 13 | 415 ms (5/5) | 6,7 ms (5/5) | 29× |
| 10 | 16 | 375 ms (5/5) | 62 ms (5/5) | 2,5× |

- El algoritmo de la comunidad terminó **72 de 80** corridas y el nuestro
  **77 de 80**. No hubo ninguna corrida que terminara solo el de la comunidad.
- En las 72 corridas en que terminaron los dos, **coinciden siempre** en el
  número de piezas.
- Entre esas 72, el nuestro fue más rápido en 58, con una aceleración mediana
  de **3,4×**.
- El de la comunidad ganó en 14, casi todas en 4×4. Ahí su coloreo con
  conjuntos de bits es más barato que el backtracking.

**Lectura.** Los dos son exponenciales. La ventaja del nuestro crece cuando no
caben todas las piezas (6×6 con 16: 21×) porque descarta antes las combinaciones
imposibles. El caso más difícil para ambos es 8×8 con 13 a 16 piezas, cerca del
límite de 10 s.

## Cómo encaja en el informe

| Sección del informe | Sale de |
|---|---|
| 2. Problemas seleccionados | Este README |
| 3. Análisis de tiempo | Tablas de algoritmos y de funciones |
| 4. Desarrollo | `algoritmo_comunidad.ts` y `conjunto_independiente.ts` |
| 5. Experimentación | `benchmark.csv` |
| 8. Apéndices | Código fuente completo de ambos archivos |
