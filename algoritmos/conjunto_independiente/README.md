# Problema 1 · Máximo de piezas sin ataques

> Sección 2 del informe (*Problemas seleccionados*). Se compara un algoritmo
> **aprobado por la comunidad** contra **nuestro algoritmo**:
>
> - [`algoritmo_comunidad.ts`](algoritmo_comunidad.ts): clique máximo de Tomita y Seki (MCQ).
> - [`conjunto_independiente.ts`](conjunto_independiente.ts): el modelo, nuestro algoritmo y la verificación.
> - [`recursos_comunes.ts`](recursos_comunes.ts): las herramientas que usan los dos algoritmos.
> - [`benchmark.ts`](benchmark.ts): los experimentos.

## Pregunta

Dado un tablero y un set de piezas, ¿cuál es el **máximo de piezas** que se
pueden colocar sin que ninguna ataque a otra?

## Entrada y salida

**Entrada**

- Tablero de n×n. La app usa siempre el de ajedrez (8×8); el benchmark prueba también otros tamaños.
- En la app, el set de piezas no se edita: se elige uno de 50 sets fijos
  (`Chess_Lab/src/data/pieceSets.ts`).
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
- Ejemplo con el set 1 de la app (10 piezas en 8×8): 640 nodos y 101 244 aristas.

Los dos algoritmos reciben **el mismo grafo**, construido por `construir_grafo`.

## Algoritmos

| | Algoritmo de la comunidad | Nuestro algoritmo |
|---|---|---|
| Función | `resolver_comunidad` | `resolver_exacto` |
| Idea | Clique máximo del grafo complemento: un conjunto independiente de G es un clique de Ḡ. Ramificación y poda con cota por coloreo. | Backtracking por casilla: recorre el tablero y en cada casilla pone una pieza que no choque con nada, o la deja vacía. Poda si colocadas + las que aún caben ≤ mejor. |
| Qué sabe del problema | Nada: trabaja sobre un grafo genérico | Que los nodos vienen de piezas y casillas |
| Peor caso | O(2^V) | O(6^(n²)) |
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

### Nuestro algoritmo: backtracking por casillas

Es la forma en que una persona resolvería el problema a mano: recorrer el
tablero de a8 a h1 y decidir, casilla por casilla, qué poner.

```
buscar(casilla, libres):
    caben = min(piezas sin colocar, casillas que faltan)
    si colocadas + caben ≤ mejor: descartar la rama
    si caben = 0: guardar la solución y volver
    para cada tipo de pieza que todavía quede:
        tomar la siguiente pieza libre de ese tipo
        si no choca con ninguna colocada:
            colocarla y buscar(casilla + 1, libres ∩ compatibles)
            quitarla
    dejar la casilla vacía y buscar(casilla + 1, libres)
```

- Las piezas de un mismo tipo se usan en orden (primero la 1, después la 2…),
  así que la misma colocación nunca se prueba dos veces con piezas cambiadas.
- En cada casilla hay como mucho 6 opciones (vacía o uno de los 5 tipos), de
  ahí el peor caso O(6^(n²)).

## Condiciones de la comparación

Los dos algoritmos se miden en igualdad de condiciones:

| Condición | Comunidad | Nuestro |
|---|---|---|
| Grafo | `construir_grafo`, el mismo para ambos | el mismo |
| Conjuntos de nodos | bits de `recursos_comunes.ts` | los mismos |
| Nodos compatibles | `compatibles(grafo)` | la misma función |
| Reloj y conteo de pasos | `crear_reloj` | el mismo |
| Poda | la de su método (coloreo) | la de su método (piezas que caben) |
| Optimizaciones extra | ninguna | ninguna |

El tiempo de cada algoritmo incluye preparar sus conjuntos de nodos
compatibles. Ninguno lleva heurísticas aparte de las que definen su método:
nada de órdenes especiales, cotas reforzadas ni soluciones iniciales.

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
| `resolver_exacto(grafo, { limiteMs })` | `conjunto_independiente.ts` | Nuestro algoritmo | O(6^(n²)) |
| `compatibles(grafo)` | `recursos_comunes.ts` | Nodos que pueden estar junto a cada nodo | O(V²/32) |
| `crear_reloj(limiteMs)` | `recursos_comunes.ts` | Cuenta pasos y corta al pasar el límite | O(1) por paso |

Las casillas se numeran `casilla = fila·n + columna`, con la fila 0 arriba. En
8×8, la casilla 0 es a8 y la 63 es h1; `nombre_casilla` hace la conversión.

## Experimentación (`benchmark.ts`)

**Cómo correrlo.** Desde la raíz del repositorio (Node 22.18+ ejecuta TypeScript
directamente). Tarda unos 5 minutos.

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
mediana (tiempo de la comunidad / tiempo del nuestro; menor que 1 = ganó la
comunidad).

| n | P | Comunidad | Nuestro | Aceleración |
|---|---|---|---|---|
| 4 | 6 | 1,1 ms (5/5) | 1,5 ms (5/5) | 0,85× |
| 4 | 10 | 1,5 ms (5/5) | 1,6 ms (5/5) | 1,16× |
| 4 | 13 | 2,3 ms (5/5) | 1,4 ms (5/5) | 1,38× |
| 4 | 16 | 5,2 ms (5/5) | 1,8 ms (5/5) | 2,46× |
| 6 | 6 | 0,1 ms (5/5) | 0,2 ms (5/5) | 1,06× |
| 6 | 10 | 95 ms (5/5) | 1,0 s (5/5) | 0,13× |
| 6 | 13 | 632 ms (5/5) | 2,3 s (5/5) | 0,19× |
| 6 | 16 | 4,3 s (5/5) | 5,1 s (4/5) | 1,02× |
| 8 | 6 | 0,4 ms (5/5) | 0,4 ms (5/5) | 1,09× |
| 8 | 10 | 4,9 ms (5/5) | 1,3 s (5/5) | 1,16× |
| 8 | 13 | 8,0 s (1/5) | 8,0 s (1/5) | 1,11× |
| 8 | 16 | 8,4 s (1/5) | 10,0 s (0/5) | — |
| 10 | 6 | 1,3 ms (5/5) | 1,1 ms (5/5) | 1,15× |
| 10 | 10 | 3,1 ms (5/5) | 2,8 ms (5/5) | 1,10× |
| 10 | 13 | 472 ms (5/5) | 13 ms (5/5) | 7,45× |
| 10 | 16 | 483 ms (5/5) | 193 ms (5/5) | 1,19× |

- El algoritmo de la comunidad terminó **72 de 80** corridas y el nuestro
  **70 de 80**. Hubo 2 corridas que terminó solo el de la comunidad y ninguna
  que terminara solo el nuestro.
- En las 70 corridas en que terminaron los dos, **coinciden siempre** en el
  número de piezas.
- Tiempo total de las 80 corridas: **112 s** la comunidad y **140 s** el nuestro.
- Si se cuentan solo las corridas en que el más lento tardó al menos 50 ms
  (las que no son instantáneas), la comunidad ganó **12** y el nuestro **8**.
- En las corridas instantáneas (menos de 5 ms) los dos empatan en la práctica:
  la diferencia es ruido de medición.

**Lectura.** Los dos son exponenciales. La comunidad gana en los casos medianos
(6×6 con 10 a 13 piezas, 8×8 con 10): su coloreo descarta ramas enteras de una
vez, mientras que nuestro recorrido tiene que pasar por muchas casillas vacías.
El nuestro solo saca ventaja cuando el tablero es grande y sobran casillas
(10×10 con 13 piezas), porque llena las primeras filas rápido y la poda corta
el resto. El caso más difícil para ambos es 8×8 con 13 a 16 piezas, cerca del
límite de 10 s.

## Cómo encaja en el informe

| Sección del informe | Sale de |
|---|---|
| 2. Problemas seleccionados | Este README |
| 3. Análisis de tiempo | Tablas de algoritmos y de funciones |
| 4. Desarrollo | `algoritmo_comunidad.ts`, `conjunto_independiente.ts` y `recursos_comunes.ts` |
| 5. Experimentación | `benchmark.csv` |
| 8. Apéndices | Código fuente completo de ambos archivos |
