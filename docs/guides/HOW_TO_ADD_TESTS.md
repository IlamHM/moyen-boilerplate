# HOW_TO_ADD_TESTS.md — Testing Setup & Workflow

## 1. Current State

**Testing is installed and active** (CHG-0014, ADR-0010):

| Level | Tool | Commands |
|---|---|---|
| Unit/Component | Vitest + React Testing Library (jsdom) | `npm test`, `npm run test:watch` |
| E2E | Playwright (chromium/firefox/webkit locally) | `npm run test:e2e`, `npm run test:e2e:ui` |

- Unit tests run in CI (`.github/workflows/ci.yml`: lint → typecheck → unit → build)
- E2E is local-only for now (browser download + dev server too slow/flaky for CI without a preview env)
- Playwright auto-boots `npm run dev` on :3000 via `webServer` config — no manual server start needed

## 2. Conventions (ADR-0010)

- **Colocated unit tests:** `*.test.ts(x)` next to the source file (e.g., `components/ui/button.test.tsx`)
- **E2E specs:** `e2e/*.spec.ts`
- Vitest globals (`describe`, `it`, `expect`) are ON; types come from `/// <reference types="vitest/globals" />` in `vitest.setup.ts` — no import boilerplate needed
- jest-dom matchers (`toBeInTheDocument`, `toBeDisabled`, ...) available everywhere via setup
- `@/*` alias works in tests (matches tsconfig)
- One behavior per test; descriptive names; no snapshots of large components
- `vitest.config.ts` excludes `e2e/**` so `npm test` never picks up Playwright specs

## 3. Adding a unit test

1. Create `<file>.test.tsx` next to the source
2. Use `render`/`screen` from `@testing-library/react`; query by role, not test-id
3. Run `npm test` — must be green before committing (R7.7)

Example — `components/ui/button.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react"
import { Button } from "@/components/ui/button"

describe("Button (smoke)", () => {
  it("renders its children as a button", () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument()
  })
})
```

## 4. Adding an E2E test

1. Create `e2e/<flow>.spec.ts`
2. Use `page.goto("/")` etc.; `baseURL` is `http://localhost:3000` (webServer handles startup)
3. Run `npm run test:e2e` (add `--project=chromium` for speed)
4. First run on a machine: `npx playwright install` (browsers download per-OS)

## 5. What to Test (priorities, from RULES.md R6.7)

| Priority | Test what |
|---|---|
| 1 | Bug fixes — a regression test that failed before the fix |
| 2 | Pure business logic (R3.5 makes this easy by design) |
| 3 | Components with non-trivial interaction (forms, theme toggle, command palette) |
| 4 | E2E critical user paths (when the app has real flows) |

## 6. Maintenance notes

- **Do NOT bump `@vitejs/plugin-react` past v5** without re-checking: v6 (rolldown) conflicts with shadcn CLI's `@babel/core@7` pin (ERESOLVE). See CHG-0014.
- Playwright browsers live in `%LOCALAPPDATA%\ms-playwright` — re-run `npx playwright install` after Playwright version bumps.
- CI chain rule: lint → typecheck → unit → build → (e2e only when a preview env exists).
- Coverage tooling is not installed; add `@vitest/coverage-v8` when coverage numbers are needed.
