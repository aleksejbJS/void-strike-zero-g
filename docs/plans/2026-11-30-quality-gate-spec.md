# Quality gate + GameCanvas split — spec

Date: 2026-11-30 · Branch: `chore/quality-gate` (worktree `.claude/worktrees/quality-gate`, from `origin/main` 6edd6cd)
Origin: external review (owner chose option B: quality gate first, then split `GameCanvas.tsx`).

## Goal

1. Every pull request gets an automatic green/red verdict: types, lint, tests, build, server tests.
2. `src/components/GameCanvas.tsx` (1126 lines, limit is 200) becomes a thin React shell over focused modules,
   with **no change in behaviour** players can notice.

Player-visible changes: none. No new version / patch-notes entry unless the owner wants one.

## Verified starting point (fresh `npm ci` on origin/main)

| Check | Result |
|---|---|
| `npm test` | 3389 passed, **2 suites fail**: `server/src/gameServer.test.ts`, `session.e2e.test.ts` (root has no `socket.io`) |
| `npx tsc --noEmit` | **14 errors**: 10 = server files compiled by the root config without server deps; `tunneling.ts` `import =`; `fuelPump.test.ts`; `lastStop.test.ts`; `vitest.config.ts` (vitest 1.6 bundles vite 5, the app uses vite 6) |
| `npm run lint` | **does not run**: ESLint 9 ignores `.eslintrc.json` |
| `server` `npm test` | placeholder `exit 1` |
| CI | only `deploy.yml` (build → Pages on push to main) and the Supabase keep-alive. Nothing runs on PRs |
| Root vitest also collects `.claude/worktrees/**` | duplicates every test in a checkout that has worktrees |
| `--strict` | 2186 errors → **out of scope**, separate project |
| `src/game/systems/matchmaking.ts` | imported nowhere, points to a dead Heroku URL → delete |
| Server audit | `body-parser` 2.2.1 (high, via express, `npm audit fix` without `--force`); `axios` 0.21 (high, via `localtunnel`, dev tunnel only) |

## Part 1 — Quality gate (PR 1)

1. **Test split**
   - Root `vitest.config.ts`: `exclude` `.claude/**`, `server/**` (plus defaults).
   - `server/vitest.config.ts` (node environment); `server/package.json` `"test": "vitest run"`, vitest as server devDependency.
   - Root scripts: `test:server` (`npm --prefix server test`), `test:all` (`npm test && npm run test:server`), `typecheck`.
2. **TypeScript clean**
   - Root `tsconfig.json`: `exclude: ["server", "dist", ".claude"]`; server is checked by its own `tsconfig.json` (`npx tsc -p server`).
   - `tunneling.ts`: `import localtunnel from 'localtunnel'`.
   - Fix `fuelPump.test.ts` (hook returns a value) and `lastStop.test.ts` (Rect vs Platform) in the tests, not the game code.
   - Upgrade `vitest`, `@vitest/ui`, `@vitest/coverage-v8` 1.x → 3.2 (supports vite 6); add `provider: 'v8'` to coverage.
     The full suite must stay at 3389 passed afterwards; any test that breaks from the upgrade is fixed in the test.
3. **ESLint 9 flat config**
   - Replace `.eslintrc.json` with `eslint.config.js` (typescript-eslint, react, react-hooks; same rules).
   - Existing violations are **warnings**, not errors, so the gate can turn on now; `npm run lint` exits 0.
     Turning warnings into errors is later, rule by rule.
4. **CI** — new `.github/workflows/ci.yml` on `pull_request` and push to `main`, Node 20, two jobs:
   - `client`: `npm ci` → `typecheck` → `lint` → `test` → `build`.
   - `server`: `npm ci` (root, server imports `src/`) → `npm ci --prefix server` → `tsc -p server` → `test:server`.
   - `deploy.yml` stays as it is.
5. **Hygiene**: delete `src/game/systems/matchmaking.ts`; `npm audit fix` (no `--force`) in `server/`; `localtunnel` decision below.

Done when: all five commands green locally and in CI on the PR itself.

## Part 2 — GameCanvas split (PR 2, after PR 1 is merged)

Pure move-refactor: code moves, logic does not. Target layout (each file ≤ 200 lines):

| New module | Takes from GameCanvas | Kind |
|---|---|---|
| `src/game/session/initialState.ts` | `makeInitialState` (written twice today: ref init + function) | pure |
| `src/game/session/initLevel.ts` | `initLevel`, offline player + bot creation, `effectiveMapFor` | pure, unit-tested |
| `src/game/session/visualCache.ts` | cache creation + reset (duplicated in `restartRound` and unmount) | pure, unit-tested |
| `src/game/session/stageLayers.ts` | Pixi layer stack (viewRoot, world, decals, zone, platforms, game, marks, ui) | Pixi |
| `src/game/session/onlineSession.ts` | tournament / browser host / join (peer or socket) + `ClientSession` callbacks | net |
| `src/game/session/eventBridge.ts` | `gameEvents` → kill feed, sounds, flag banner, effects, screen shake | events |
| `src/game/session/inputController.ts` | keyboard, mouse, blur/visibility, touch sticks, wheel, jump latch; one `dispose()` | input |
| `src/game/session/frameLoop.ts` | ticker body: fixed step, offline physics step, Hunger finished frame, render sync | loop |
| `src/game/session/hudBridge.ts` | throttled HUD pushes (objective, match clock, gun game, debug F3 stats) | HUD |
| `src/game/session/pickupTextures.ts` | upgrade spawned pickups once textures load | Pixi |
| `src/game/session/gameSession.ts` | `GameSession` controller: owns the Pixi app, wires the above, `start()` / `dispose()` | glue |
| `src/components/game/useHungerHud.ts` | Hunger Games React state, bets, round reset | React hook |
| `src/components/GameCanvas.tsx` | create/dispose `GameSession`, render `GameHud` | React shell |

`GameSession` talks to React only through a small callback object (`HudSink`): no React state inside `src/game/session`.

Order: one extraction per commit, `typecheck` + full tests after each. Extract pure parts first
(initialState, initLevel, visualCache), then input, events, net, loop, and the controller last.

**Safety net (added in PR 2, before the first extraction):** headless Chromium smoke test
(`npm run smoke`, Playwright, already used locally): start offline Deathmatch, Hunger Games, Gun Game and `#range`; for each
assert a canvas exists, the F3 tick counter advances, a key press moves the fighter, no console/page errors, and leaving
the match returns to the menu without errors. It runs before and after the refactor; runs in CI if WebGL works there
(SwiftShader), otherwise local-only and noted in the PR.

Found while reading (fixed only if the owner agrees, otherwise moved as-is):
- Gun Game reset in the ticker reads React state captured at mount (`gunGameStatus`, `gunGameWinner`), so it never clears; harmless today because a mode change remounts.
- `isMutedRef` is synced by two identical effects.

## Out of scope

`strict` mode (2186 errors), bundle code splitting, Pixi upgrade, server CORS / rate limiting (no hosted game server: online is P2P),
P2P host cheating (separate product topic).

## Owner decisions (2026-11-30)

1. `localtunnel` stays (dev only); its axios advisory is accepted and stays in the audit report.
2. Smoke test runs in CI if WebGL works there, otherwise local only and noted in the PR.
3. Two PRs: gate first; the split starts after the gate PR is merged.
4. The two small findings are fixed in PR 2 as separate commits after the move.
