# HOW_TO_ADD_FEATURES.md — Feature Development Workflow

> Target: adding new functionality (pages, components, routes, API endpoints, data features).
> For modifying existing app details (theme, layout, metadata), see `HOW_TO_MODIFY_APP.md`.

## 0. Prerequisites

- You are on `dev` and your working tree is clean (`git status`).
- Session Boot Sequence has been run (RULES.md §6.1).

## 1. Branch Naming

```bash
git checkout dev
git pull            # remote exists: origin → github.com/IlamHM/moyen-boilerplate
git checkout -b feat/<short-name>   # e.g. feat/user-profile
```

Branch naming conventions: `feat/*`, `fix/*`, `docs/*`, `chore/*`, `release/*`.

## 2. Tier Check (RULES.md §7)

| Tier | Example | Approval |
|---|---|---|
| T1 | adding a preset component to a page | none |
| T2 | a new page or isolated component | show plan, proceed |
| T3 | feature spanning multiple layers / new dependency / DB schema | **plan approval first** |
| T4 | auth, payments, destructive migration | **written confirmation** |

## 3. Standard Flow (per feature)

1. **Define the requirement.** One paragraph in the PR/commit description. If the feature belongs to the boilerplate product itself, add it to `docs/PRD.md` (Scope or Backlog) first.
2. **Check design system first.** Does a preset component already cover the UI? (`npx shadcn@latest add <component>` — only from the pinned preset `b27Gdmim`, per DESIGN.md.) Do not hand-roll what the preset provides.
3. **Follow architecture rules** (ARCHITECTURE.md): Server Components by default; `"use client"` only where interactivity is needed; DB access only in server layer; validate input with Zod at boundaries.
4. **Place files correctly:**
   - Route/page → `app/<route>/page.tsx`
   - Reusable presentational component → `components/<name>.tsx`
   - Domain feature (logic + components together) → `features/<domain>/`
   - Custom hook → `hooks/use-<name>.ts`
   - Server-only logic → `server/` (create when first needed)
   - Auth (provider, guards, sign-in) → see `docs/guides/HOW_TO_ADD_AUTH.md` (Firebase Auth recipe, per project)

   For mutations, supply project-specific callbacks to
   `executeMutation` in `server/mutations/pipeline.ts`; do not reorder its
   authentication → Zod → authorization → Firestore transaction → revalidation
   stages. Exception logs use only operation, static stage, and sanitized error
   name; do not pass messages, stacks, causes, raw thrown values, or inputs to
   the logger. `features/mutation-skeleton/actions.ts` and
   `app/api/mutations/example/route.ts` are intentionally disabled examples:
   they return `not_configured` (HTTP 503 for POST) and perform no identity,
   write, or cache work until a real feature replaces them.
5. **Write tests** for non-trivial logic (see `HOW_TO_ADD_TESTS.md`; Vitest + React Testing Library are installed and `npm test` runs the suite).
6. **Verify:** `npx tsc --noEmit` + `npm run lint` + `npm run build` (or `npm run dev` + manual check).
7. **Update state:** note the change in the PR / commit per RULES.md §8 (ADRs and known issues are recorded in commit history and PR discussion).

## 4. Merge Back

```bash
git checkout dev
git merge feat/<short-name>
# resolve conflicts if any; re-run verification (step 6) after merge
git branch -d feat/<short-name>   # optional cleanup
```

Merges to `main` happen only for releases: `git checkout main && git merge dev`.

## 5. Commit Message Convention

Use conventional commits, in English:

```
feat: add user profile page
fix: correct theme flash on first load
docs: split AGENT_MASTER_SKILL into docs/ structure
chore: consolidate .gitignore
```

## 6. Anti-Patterns (do NOT)

- ❌ Adding a dependency without justification (R3.10)
- ❌ Copying a component from a random registry instead of the pinned preset
- ❌ Working directly on `main`
- ❌ Leaving a `feat/*` branch unmerged and starting another on top of it
