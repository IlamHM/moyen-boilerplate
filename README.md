# My Boilerplate — Next.js Master Boilerplate

A reusable **Next.js 16 (App Router) starter** with a pinned shadcn design system,
Firebase setup, quality tooling, and documentation for AI-assisted development.

## Fork quickstart

1. Fork this repository, then clone your fork:

   ```bash
   git clone <your-fork-url>
   cd <your-fork-directory>
   npm install
   ```

2. Copy [`.env.example`](./.env.example) to `.env` and fill in the Firebase values.
   The public web-app values and server-only Admin SDK credentials are listed in
   [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md#5-environment-variables-names-only).

   ```bash
   cp .env.example .env
   npm run dev
   ```

   Open http://localhost:3000.

3. Optional: run the Firebase Emulator Suite using the global `firebase-tools` CLI.
   See [Firebase local development](./docs/guides/HOW_TO_FIREBASE.md) for emulator
   environment variables and SDK behavior. Never enable emulator variables in production.

   ```bash
   npm install --global firebase-tools
   npm run emulators
   ```

## What's included vs. per-project

| Included in this boilerplate | Add or customize per project |
|---|---|
| Next.js 16 + React 19 + TypeScript strict mode | [Firebase Auth](./docs/guides/HOW_TO_ADD_AUTH.md) |
| Tailwind CSS v4 + 52 shadcn components + Lucide icons | [Firestore collections, indexes, and rules](./docs/SCHEMA_DATABASE.md) |
| Recharts, TanStack Table, sonner, and Leaflet | [Storage rules and Cloud Functions](./docs/SCHEMA_DATABASE.md) |
| Firebase client + Admin SDK setup and Zod env validation | [Deployment configuration and release flow](./docs/guides/HOW_TO_DEPLOY.md) |
| Error boundaries and loading/not-found UI | Application-specific schema, features, and authorization |
| Starter Firestore/Storage rules + Emulator Suite wiring | |
| Vitest + React Testing Library + Playwright | |
| [GitHub Actions CI](./.github/workflows/ci.yml) + ESLint + Prettier | |
| Documentation and AI-assistant conventions | |

## First-fork checklist

- [ ] Rename the project in [`package.json`](./package.json).
- [ ] Point `origin` to your new repository: `git remote set-url origin <your-repository-url>`.
- [ ] Create a Firebase Console project and fill `.env`; keep server credentials private.
- [ ] Reset [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) for the new project.
- [ ] Replace the kitchen-sink demo pages with your application; the demo login is not authentication.
- [ ] Review Firestore/Storage rules before deploying project-specific collections.

## Common commands

```bash
npm run dev            # development server
npm run build          # production build
npm run lint           # ESLint
npx tsc --noEmit       # typecheck
npm test               # unit/component tests
npm run test:e2e       # Playwright E2E tests (local)
npm run emulators      # Firebase Emulator Suite
```

## Documentation Map

Start with [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md),
[`docs/RULES.md`](./docs/RULES.md), and
[`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) for application context.

| File | Purpose |
|---|---|
| [`docs/RULES.md`](./docs/RULES.md) | Assistant behavior, verification, state, and change protocols |
| [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) | Architecture rules and repo structure |
| [`docs/DESIGN.md`](./docs/DESIGN.md) | Design system, theme tokens, and fonts |
| [`docs/PRD.md`](./docs/PRD.md) | Product requirements and scope |
| [`docs/SCHEMA_DATABASE.md`](./docs/SCHEMA_DATABASE.md) | Firebase-only backend and Firestore guidance |
| [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) | Living stack, ADRs, tasks, and known issues |
| [`docs/CHANGELOG_AI.md`](./docs/CHANGELOG_AI.md) | Append-only change log, newest first |

**Guides:**

- [Adding features](./docs/guides/HOW_TO_ADD_FEATURES.md) — branch, build, verify, log, merge
- [Firebase local development](./docs/guides/HOW_TO_FIREBASE.md) — emulators, env vars, SDK wiring
- [Adding Firebase Auth](./docs/guides/HOW_TO_ADD_AUTH.md) — client, provider, guards, login, rules
- [Modifying app details](./docs/guides/HOW_TO_MODIFY_APP.md) — theme, fonts, layout, metadata
- [Adding tests](./docs/guides/HOW_TO_ADD_TESTS.md) — Vitest, React Testing Library, Playwright
- [Deploying](./docs/guides/HOW_TO_DEPLOY.md) — Vercel, alternatives, release flow
- [Debugging](./docs/guides/HOW_TO_DEBUG.md) — root-cause analysis and repo quirks
- [Writing and maintaining docs](./docs/guides/HOW_TO_WRITE_DOCS.md) — documentation conventions
- [Contexts B/C/D](./docs/guides/CONTEXTS_B_C_D.md) — Firebase and SPA variant reference

## Working with AI assistants

- [`AGENTS.md`](./AGENTS.md) is the always-on session baseline.
- [`docs/RULES.md`](./docs/RULES.md) defines verification and root-cause-analysis rules.
- [`docs/PROJECT_STATE.md`](./docs/PROJECT_STATE.md) and
  [`docs/CHANGELOG_AI.md`](./docs/CHANGELOG_AI.md) preserve project state between sessions.

Branch model: `main` (stable) ← `dev` (integration); feature and documentation
branches start from `dev`.

## Adding shadcn components

Use only the pinned preset (`b27Gdmim`, ADR-0001), never random registries:

```bash
npx shadcn@latest add <component-name>
```

```tsx
import { Button } from "@/components/ui/button";
```
