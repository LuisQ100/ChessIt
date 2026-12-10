# Motor de ajedrez (IA)

ChessIt incluye un motor simple para jugar contra la computadora. Evalúa posiciones por puntos de material y busca la mejor jugada mirando **3 medias jugadas** (*plies*) hacia adelante.

## Ubicación

- `src/ia.ts` — motor puro (sin DOM, sin mutar `Partida`).
- `src/vista.ts` — integración en la UI (turno de la computadora, selector de oponente/lado).
- `views/index.pug` — controles «Oponente» y «Jugar como».
- `src/ia.test.ts` — pruebas del motor.

## Uso en la app

1. En el panel, elegir `Oponente: Computadora`.
2. Elegir `Jugar como: Blancas` o `Negras`.
3. Pulsar **Iniciar partida**.

La computadora responde automáticamente en su turno (la interfaz muestra «Pensando…»). Aplica las mismas reglas que una jugada humana (enroque, al paso, promoción, jaque/mate/tablas) y suma el incremento de reloj al mover.

## API

```ts
import { elegirMovimiento } from "./ia";

const movimiento = elegirMovimiento(tablero, jugador, 3);
// => Movimiento | null
```

- `tablero`: estado del tablero (`Board`).
- `jugador`: bando al que le toca mover (`jugadores.blancas` / `jugadores.negras`).
- `profundidad`: medias jugadas a explorar (por defecto `3`).
- Devuelve el `Movimiento` elegido, o `null` si no hay jugadas legales.

Función auxiliar exportada:

- `generarLegales(tablero, jugador): Movimiento[]` — lista las jugadas legales del bando (reutiliza la generación y validación de reglas).

## Cómo funciona

### 1. Generación de jugadas legales

Para cada pieza propia (`tablero.piezasDe(jugador)`) se piden sus movimientos a `Movimientos.obtenerMovimientos(...)` (`src/movimientos.ts` / `src/reglas/*`). Así el motor hereda toda la legalidad existente: movimiento por pieza, clavadas, evasión de jaque, enroque (camino no atacado), captura al paso y promociones. Se descarta explícitamente cualquier captura del rey.

### 2. Búsqueda: negamax + alfa-beta (profundidad 3)

- **Ply (media jugada):** un movimiento de un solo bando. Profundidad 3 = mi jugada → respuesta rival → mi jugada, y luego se evalúa la posición.
- **Negamax:** forma compacta de minimax para juegos de suma cero. El bando al turno siempre maximiza su propio puntaje; el resultado del rival se invierte:

  ```text
  puntaje = -negamax(copia, oponente, profundidad - 1, -beta, -alfa, ply + 1)
  ```

  Produce la misma decisión que minimax, con menos código.
- **Poda alfa-beta:** corta ramas que no pueden cambiar la decisión (`alfa >= beta`).
- **Ordenación de jugadas:** se prueban primero capturas y promociones (por valor de la pieza capturada/atacante y por promoción) para que la poda sea más efectiva.
- Cada jugada se simula sobre una copia: `tablero.clonar()` + `copia.mover(movimiento)`. La partida real nunca se muta durante la búsqueda.

### 3. Evaluación (por puntos)

La evaluación se calcula desde la perspectiva del bando evaluado.

Valores de material:

| Pieza   | Puntos |
|---------|-------:|
| Peón    |    100 |
| Caballo |    320 |
| Alfil   |    330 |
| Torre   |    500 |
| Reina   |    900 |
| Rey     |  20000 |

- `puntaje = (material propio − material rival) + (movilidad propia − movilidad rival) * 2`
- **Mate** (para el bando al que le toca mover): `-MATE + ply` (prefiere dar mate antes y retrasar recibirlo). `MATE = 1_000_000`.
- **Ahogado / tablas / material insuficiente:** `0`.
- Si falta un rey en una posición simulada, se trata como mate ganado/perdido.

La movilidad es un pequeño desempate para evitar jugadas pasivas cuando el material está igualado.

## Por qué está diseñado así

- **Simple y rápido:** profundidad fija 3 + alfa-beta + ordenación de capturas mantiene la respuesta ágil en el navegador.
- **Correcto por reutilización:** delega las reglas a la lógica existente (`Movimientos`, `Board`, `reglas/*`) en vez de reimplementarlas.
- **Puro y testeable:** no depende del DOM ni de estado global; se prueba en Node/Vitest (`src/ia.test.ts`).

## Límites conocidos

- **Horizonte fijo (3 plies):** puede fallar tácticas que ocurren justo más allá de la profundidad (efecto horizonte). No hay *quiescence search*.
- **Evaluación solo de material + movilidad:** no considera seguridad del rey, estructura de peones, desarrollo, tablas pieza-casilla (PST), etc.
- **No razona sobre tablas por repetición o regla de 50 jugadas durante la búsqueda** (esas reglas se calculan en `Partida`, no en la evaluación del tablero); optimiza la posición sobre el tablero.
- **Sin libro de aperturas ni conocimiento de finales**.
- **Deshacer = 1 jugada:** en modo computadora, deshacer la respuesta de la IA deja el turno a la IA y esta vuelve a mover de inmediato.
- **Fuerza estimada (aproximada): ~700–900 Elo**. No es una medición: es una estimación por diseño. Gana material colgado y mates simples; pierde de forma consistente contra juego táctico sólido (~1200+).

## Posibles mejoras

- Dificultad configurable por profundidad (1/2/3).
- Tablas pieza-casilla (PST) para juego posicional básico.
- *Quiescence search* en capturas.
- *Iterative deepening* con límite de tiempo.
- Deshacer 2 plies en modo computadora.
- Medición real de Elo (partidas automatizadas contra un motor de referencia).
