# Working on Zeno (for AI agents and new contributors)

Zeno is a self-hostable maths whiteboard (React + Excalidraw, Vite) with a Node server (`server/`, SQLite) and a
learner model for a class study. Read `docs/architecture.md` for how it fits together and the "Project layout" section
of `docs/development.md` for what each file does. This file is the short list of what you need before you change code.

## Commands

```bash
npm run dev            # web on :5173 (Vite), API on :8787 (node --watch server/index.ts)
npm run check          # the local check in one go: typecheck, lint on changed files, tests touching the change
npm run typecheck      # tsc over src AND tests (plain `npx tsc -p .` skips the tests); ~20 s after the first run
npm run lint
npm run test:changed   # only the test files that import something changed since main
node --import ./scripts/ts-register.mjs --test tests/<name>.test.ts   # one test file
npm run snapshot       # every skill's questions against the fixture; `-- --write` after a meant change
npm run build && npm run e2e   # Playwright against the built app; build first or e2e tests the old bundle
```

Locally `npm run check` is enough (typecheck, lint and the tests you touched); CI (`check`, `docker`, `e2e`) runs
the full suite. The whole e2e suite takes over 30 minutes, so run single specs: `npx playwright test e2e/<name>.spec.ts`.

## Recipes

- **New live piece** (an interactive tool on the board): logic in `src/math/<piece>.ts`, component in
  `src/live/<Piece>.tsx`; register the state type, default size and initial state in `src/math/live.ts`, the component
  in `src/live/registry.tsx`, the preview in `src/math/shapes.ts`, one entry in `src/menus.ts` and a grade band in
  `src/menuGrades.ts`; the name in all three locales. Copy a recent piece such as `doubleLine` (grep it to see every file).
- **Pieces work by hand**: drag, tap and box-select through `src/live/hand.tsx`, not rows of buttons. Kept as buttons:
  ladder tiles, Next/step back, text inputs.
- **New ladder game**: build it on `useGame` (`src/live/useGame.tsx`) and add a `GAME_KEYS` entry in
  `src/model/gameKeys.ts` so teachers can assign it.
- **New practice skill**: one file in `src/math/skills/`, joined to an existing area. Never add a new area: it shifts
  every number in the thesis simulations. Then `npm run snapshot -- --write` and a labelled answer in
  `tests/fixtures/answers.json`.
- **Text**: every string lives in `src/locales/en.ts`, `ka.ts` and `ru.ts`; a test fails if their keys differ.
- **Server code** imports only from `src/model` (and import-free `src/math` files) with explicit `.ts` extensions,
  or the docker build fails.

## Seeing it run

- On a board in a dev build, `window.__zeno` skips the clicking: `__zeno.insert("baseTen")` puts a piece in the view
  and returns its id, `__zeno.pieces()` lists `{ id, kind, state }`, `__zeno.setState(id, state)` sets one (saved and
  undoable like a user's change). Production builds don't have it.
- `.mcp.json` declares the Playwright MCP server, so an MCP-capable agent can open http://localhost:5173 and drive it.
- `.claude/settings.json` pre-allows the read-only and check commands above for Claude Code.

## Things that bite

- `src/model/arms.ts` FEATURES is ordered; tests assert `indexOf(f) > indexOf("stepdown")`, never `.at(-1)`.
- Excalidraw is patched by `scripts/patch-excalidraw.mjs` on install; upgrading it fails the install on purpose until
  the patch is updated.
- Driving a live piece in a browser: the first click on a piece only puts it in use (see `boardWith` in
  `e2e/helpers.ts`); after that, scope selectors to `.live-<kind>`. Pieces use pointer events, not HTML drag and drop.
- The e2e test "itemPanel … one undo per panel" is flaky under CI load; rerun the failed job before debugging.
- A dev server on :8787 blocks a local production container on the same port.
- Typecheck is incremental: its cache is `node_modules/.cache/tsc/`. Delete that folder if tsc reports something stale.

## Style

- Comments say why, in plain words; code says what. Keep diffs small and reuse what is in `src/math` and `src/live`.
- New logic gets a test in `tests/` (node:test, no extra libraries).
- Branch off `main`, open a PR, wait for CI, merge with a merge commit.
