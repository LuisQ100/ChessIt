# Architecture

ChessIt is split into a thin server shell, a browser UI layer, and a UI-agnostic chess engine. The engine can be tested without a DOM, and the UI never implements chess rules itself.

## Layers

| Layer | Files | Responsibility |
| --- | --- | --- |
| **Server shell** | `index.ts`, `views/index.pug` | Express serves the page and mounts Vite in middleware mode. Pug renders the 64-square game shell. |
| **Browser UI** | `src/main.ts`, `src/vista.ts`, `src/render.ts`, `src/dom.ts`, `src/estilos/*` | Bootstraps the app, handles interaction, dialogs, panels, themes, and rendering. |
| **Game session** | `src/partida.ts` | Owns the current board and turn, selection, move history, snapshots for undo, and the game outcome. |
| **Board state** | `src/board.ts` | Stores pieces in a `Map`, tracks castling rights and the en passant target, and applies moves. |
| **Rules** | `src/movimientos.ts`, `src/reglas/*` | Generates pseudo-legal moves, detects attacks and checks, filters legal moves, and decides checkmate, stalemate, and draws. |
| **Domain** | `src/domain/*` | Shared types for players, pieces, squares, and moves. |

## Move flow

```text
Square click
    → TableroUI
        → Partida.seleccionar() / Partida.mover()
            → Movimientos
                → reglas/generacion.ts
                → reglas/ataques.ts
                → reglas/legalidad.ts
            → Board.mover()
        → render.ts
            → 64-square DOM grid
```

A move follows this lifecycle:

1. `TableroUI` resolves the clicked square and asks `Partida` to select or move.
2. `Partida` stores a snapshot of the board, turn, halfmove counter, and repetition key before applying a move.
3. `Movimientos` delegates rule checks to `src/reglas/*`, including pinned pieces, check evasion, castling paths, en passant, and promotion.
4. `Board.mover()` updates the pieces, castling rights, and the en passant target.
5. `Partida` switches the turn and recalculates the result, including repetition and the 50-move rule.
6. `TableroUI` re-renders the board, move history, captured pieces, and outcome dialogs.

## Project structure

```text
ChessIt/
├── index.ts                 # Express entry + Vite middleware
├── views/
│   └── index.pug            # Server-rendered game shell
├── src/
│   ├── main.ts              # Browser entry point
│   ├── vista.ts             # Interactions, dialogs, panels, themes
│   ├── partida.ts           # Session state: turns, history, undo, outcome
│   ├── board.ts             # Board state: pieces, castling rights, en passant
│   ├── movimientos.ts       # Rules facade
│   ├── reglas/
│   │   ├── generacion.ts    # Pseudo-legal move generation
│   │   ├── ataques.ts       # Attack and check detection
│   │   └── legalidad.ts     # Legal filtering and game-end rules
│   ├── render.ts            # Full-board rendering and highlights
│   ├── dom.ts               # Typed DOM helpers
│   ├── domain/              # Shared types and move model
│   └── estilos/             # CSS design tokens and layouts
├── public/                  # Static assets, fonts, and piece sprites
├── docs/                    # Documentation and README assets
└── src/*.test.ts            # Unit and integration tests
```

Root `index.html` and `public/scripts/*.js` are legacy files from an earlier version of the app. They are not loaded by the running application.

## Design decisions

- **The engine is UI-agnostic.** `Partida`, `Board`, and `Movimientos` do not import DOM code, which keeps the rules testable in Node.
- **Undo uses full snapshots.** Each move stores the board, turn, halfmove counter, and repetition key. This keeps undo reliable with castling, en passant, and promotion.
- **The board is a `Map`.** Squares map directly to pieces, so lookup and cloning stay simple.
- **Rendering is intentionally full-board.** `render.ts` clears and repaints all 64 squares, avoiding special-case DOM bookkeeping for castling, en passant, and promotion.
- **Browser and server code share one language but not one runtime.** `tsconfig.json` targets the browser with Bundler resolution; `tsconfig.server.json` targets CommonJS for `ts-node`.

## Computer opponent

The optional AI opponent lives in `src/ia.ts`. It is a pure engine (no DOM, no `Partida` mutation) that picks a move with negamax + alpha-beta (depth 3) over material/mobility scoring, reusing the existing move generation and board cloning.

See [AI.md](AI.md) for the full engine documentation.

## Engine usage

The core can be exercised without a browser:

```ts
import Partida from "../src/partida";
import { jugadores } from "../src/domain/types";

const partida = new Partida();
partida.seleccionar("e2");
partida.mover("e4");

console.log(partida.turno === jugadores.negras); // true
console.log(partida.historial);                  // [{ desde: "e2", hasta: "e4" }]
```

See [DEVELOPMENT.md](DEVELOPMENT.md) for scripts, tests, and local workflow.
