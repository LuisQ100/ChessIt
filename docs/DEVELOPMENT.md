# Development

## Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (Vite 7 requirement)
- npm

## Install and run

```bash
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** and start playing.

The port is fixed to `3000`. The dev server combines Express with Vite in middleware mode.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express + Vite dev server on port `3000`. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run tests in watch mode. |
| `npm run typecheck` | Type-check the browser and server TypeScript projects. |
| `npm run typecheck:watch` | Watch the browser TypeScript project. |
| `npm run typecheck:server` | Type-check only the Node/Express project. |

## Local workflow

- Changes under `src/` hot-reload in the browser through Vite.
- Changes to `index.ts` require restarting `npm run dev`; the Express process is not hot-reloaded.
- Changes to `views/index.pug` and `public/` assets show on browser reload.
- The app exits with `EADDRINUSE` if port `3000` or the Vite HMR port (`24678`) is already in use.

## Testing

The engine is covered by **86 Vitest tests** across board state, move rules, and game-session behavior:

```bash
npm test
npm run typecheck
```

Tests run in Node, so the rules can be verified without a browser or DOM. Test files live next to the code as `src/*.test.ts`.
