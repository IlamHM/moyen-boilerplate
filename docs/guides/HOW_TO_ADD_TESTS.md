# HOW_TO_ADD_TESTS.md — Testing Setup & Workflow

## 1. Current State (honest)

**No test runner is installed in this boilerplate.** `package.json` has no `test`,
`vitest`, `jest`, or `playwright` script/dependency. Until a runner is added, every
change relies on: `npx tsc --noEmit` (typecheck) + `npm run lint` + manual verification
in `npm run dev`.

Adding a runner is backlog item #1 in `docs/PRD.md` §7. When you add it, follow this
guide and log it (CHG entry, T3 tier — it's a new dependency).

## 2. Recommended Stack (for when you opt in)

| Level | Tool | What it covers |
|---|---|---|
| Unit/Component | **Vitest** + React Testing Library | hooks, pure logic, components |
| E2E | **Playwright** | full user flows in real browsers |

Rationale: Vitest is ESM/TS-native (no jest config friction with Next 16); Playwright
handles modern browser matrix + is the community default for Next.js E2E.

> ⚠️ UNVERIFIED: exact compatibility/config of Vitest/RTL/Playwright with the installed
> Next.js 16.3.6 + React 19.2.8. Verify against current official docs at install time
> (R1.1/R1.2) — configs below are a starting shape, not gospel.

## 3. Setup Steps (Vitest + RTL)

1. Branch: `git checkout dev && git checkout -b feat/vitest-setup`
2. Install (justify per R3.10): `npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/dom @testing-library/jest-dom jsdom`
3. Create `vitest.config.ts` with the `@/*` alias matching `tsconfig.json`:
   ```ts
   import { defineConfig } from "vitest/config"
   import path from "node:path"
   import react from "@vitejs/plugin-react"

   export default defineConfig({
     plugins: [react()],
     test: { environment: "jsdom", setupFiles: ["./vitest.setup.ts"] },
     resolve: { alias: { "@": path.resolve(__dirname, ".") } },
   })
   ```
4. Create `vitest.setup.ts`: `import "@testing-library/jest-dom/vitest"`
5. Add scripts to `package.json`: `"test": "vitest run"`, `"test:watch": "vitest"`
6. Place tests next to source (`*.test.tsx`) or in `/tests` — pick one convention and record it as an ADR.
7. First smoke test: render the Button from `@/components/ui/button` and assert it renders.
8. Verify: `npm test` green; `npx tsc --noEmit` still green.
9. Log CHG entry + update PROJECT_STATE §2 (Testing row) + close KI-2.

## 4. Setup Steps (Playwright)

1. `npm install -D @playwright/test && npx playwright install`
2. `npx playwright init` → generates `playwright.config.ts` + `e2e/` folder
3. Point `webServer` config at `npm run dev` (port 3000)
4. First spec: load `/` and assert the starter heading renders
5. Scripts: `"test:e2e": "playwright test"`
6. Verify, log CHG entry, update PROJECT_STATE.

## 5. What to Test (priorities, from RULES.md R6.7)

| Priority | Test what |
|---|---|
| 1 | Bug fixes — a regression test that failed before the fix |
| 2 | Pure business logic (R3.5 makes this easy by design) |
| 3 | Components with non-trivial interaction (forms, theme toggle) |
| 4 | E2E critical user paths (when the app has real flows) |

## 6. Conventions

- Test files: `*.test.ts(x)` colocated, or `/tests` — consistent per project.
- One behavior per test; descriptive names ("toggles dark mode when pressing d outside inputs").
- No snapshot tests of large components (maintenance trap).
- CI (when it exists) must run: lint → typecheck → unit → build → e2e.
