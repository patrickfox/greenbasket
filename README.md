# Green Basket

A demo grocery store for learning accessibility. Every interactive pattern is built twice: once accessibly, and once with the mistakes teams commonly ship. A global switch flips the whole store between the two without losing your place, and a contextual guide explains what changed and why it matters.

Live site: <https://greenbasket.a11yfox.com> (coming soon)

> The **inaccessible** version is intentionally broken. Files under `src/variants/*/inaccessible/` are teaching examples. Please don't "fix" them.

## Getting started

```sh
nvm use          # Node 22
npm install
npm run dev      # http://localhost:5173
```

Add `?mode=inaccessible` to any URL to open it in the inaccessible version.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run lint` | ESLint, including `jsx-a11y` (disabled for `inaccessible/` folders) |
| `npm run typecheck` | TypeScript project build, no emit |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright + axe). Builds and serves the app itself. |

The accessible version must have zero axe violations. The inaccessible version's violations are recorded in `tests/e2e/__snapshots__/`. If that test fails, a teaching bug was either fixed by accident or a new, unplanned one appeared. Update the snapshot only on purpose (`npx playwright test --update-snapshots`).

## How it fits together

- `src/mode/`: `ModeProvider` owns the global mode. The URL `?mode=` param wins over the stored choice, which wins over the default (accessible).
- `src/variants/`: one folder per swappable component, with `accessible/` and `inaccessible/` implementations that share a props interface. `registry.ts` maps ids to pairs; pages call `useVariant('megaMenu')`.
- `src/shell/`: demo controls (mode switch, and later the guide). The shell is never swapped and must stay accessible in both modes.
- `src/components/`, `src/pages/`: shared store UI and routes.

## Docs

- Requirements and roadmap: [`docs/specs/2026-11-17-green-basket-guide-requirements.md`](docs/specs/2026-11-17-green-basket-guide-requirements.md)
- Background from the original AccessU 2026 talk demo: [`docs/history/`](docs/history/)
- Design: the "Green Basket" Figma file

## Origin

Started as the demo for the AccessU 2026 talk *Accessible by Default*, copied from [`patrickfox/accessu-demo`](https://github.com/patrickfox/accessu-demo) at `6d97da3`. That repo keeps the original v1/v2 pages as a frozen talk artifact.
