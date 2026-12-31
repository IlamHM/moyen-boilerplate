# My Boilerplate — Next.js Starter

A reusable **Next.js 16 App Router** starter for building TypeScript applications.
It combines a UI showcase, an optional Firebase integration layer, testing and
CI tooling, and practical starting points for a new project.

## Stack and examples

- Next.js 16.4.6, React 19.3.1, TypeScript, Tailwind CSS v4, and a pinned
  shadcn/ui preset (`b27Gdmim`).
- Recharts, TanStack Table, Leaflet, Lucide icons, and Sonner; light/dark themes.
- Firebase client and Admin SDK initializers with Zod environment validation;
  Firebase is the only backend setup shipped here.
- ESLint, Prettier, Vitest, React Testing Library, Playwright, and
  [GitHub Actions CI](./.github/workflows/ci.yml).

Explore the landing page at `/`, the login at `/login`, charts at `/dashboard`,
the map at `/map`, and the example `/users` and `/settings` pages. These are
starter UI and sample data, not a complete production application.

## Quickstart

Prerequisites: **Node.js 24.12.0 (LTS)** and npm. The lockfile's optional
32-bit Windows sharp package requires Node 20; use 64-bit Windows or another
supported platform. CI currently uses Node 20, below some dependency engine
requirements.

1. Fork the repository and clone your fork, or use an existing clone:

   ```bash
   git clone <your-fork-url>
   cd <your-fork-directory>
   npm install
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000). With the Firebase
   public configuration absent, the showcase is browsable without Firebase or
   an env file. The login is a demo, not authentication.

### Authentication and Firebase (optional)

When all six public Firebase variables are configured, the login uses Firebase
email/password sign-in and the **dashboard** client guard redirects anonymous
users. The demo button still bypasses that guard using a tab-local demo session.
This is **not a security boundary**: do not connect demo sessions to real data;
implement server-side authentication and authorization for your own application.
Other example pages are not automatically protected by the dashboard guard.

For Firebase features, copy [`.env.example`](./.env.example) to `.env` and fill
the values needed by the SDKs you use. The six `NEXT_PUBLIC_*` values are public
web configuration; Admin SDK credentials are server-only and must never be
committed or exposed to the browser. The Firebase initializers validate their
respective variables when loaded. Restart the development server after env
changes. Obtain the six public values from your Firebase web app configuration;
for the Admin SDK use `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and
`FIREBASE_PRIVATE_KEY` from a service account. Follow `.env.example` for the
escaped private-key format. Use the Admin SDK only on the server (Node runtime),
and enforce authentication and authorization before accessing real data.

For optional local Firebase development, install the Firebase CLI separately
and satisfy its Emulator Suite prerequisites (including Java for Firestore),
then start the configured emulators with a demo project:

```bash
npm run emulators -- --project demo-boilerplate
```

The config includes Auth, Firestore, Storage, and an emulator UI at
http://localhost:4000. The committed Firestore and Storage rules are
**default-deny templates**, not application rules. Test and adapt them before
deployment. For local Admin Firestore and Auth, set the respective
`FIRESTORE_EMULATOR_HOST` and `FIREBASE_AUTH_EMULATOR_HOST` values shown in
`.env.example`; the Admin SDK reads them automatically. The client initializer
attempts Firestore emulator connection when its host is available; non-public
environment variables may not be available in browser bundles. Client Auth
and Storage require explicit emulator wiring. Verify every browser connection
before using it, and use a `demo-` project to avoid accidental live access.
Never set emulator variables in production.

## Commands

```bash
npm run dev            # development server
npm run build          # production build
npm run start          # serve a production build
npm run lint           # ESLint
npm run typecheck      # TypeScript without emitting files
npm test               # Vitest unit/component tests
npm run test:watch     # Vitest watch mode
npm run test:e2e       # Playwright tests
npm run test:e2e:ui    # Playwright UI
npm run emulators      # Firebase Emulator Suite (requires Firebase CLI)
```

Unit tests are colocated `*.test.ts(x)` files; Playwright specs live in `e2e/`.
For a first E2E run, install browser binaries with `npx playwright install`.
Playwright starts the dev server on port 3000 (or reuses it locally) and runs
Chromium, Firefox, and WebKit locally. CI runs lint, typecheck, unit tests, and
build, but not Playwright.

## Customize your fork

- Rename the project in [`package.json`](./package.json), update metadata,
  theme and layout, and replace the sample pages and data. Keep interactive
  client components small and server-only data access outside client bundles.
- If using Firebase, create a project, configure the appropriate env values,
  and implement project-specific Auth, Firestore indexes, and security rules.
- Choose and configure a hosting provider; none is connected by this starter.
  Configure the Node version and required secrets there, run `npm install` and
  `npm run build`, and monitor deployment logs and application health. Firebase
  rules and indexes are deployed separately; review and test them first. Keep
  the previous application deployment and reviewed rules available for rollback.
- A cloned fork already has its own `origin`; change it only if your clone
  points elsewhere and you deliberately want to retarget it.

## Project map

| Path | Purpose |
|---|---|
| [`app/`](./app/) | App Router pages, layouts, and route handlers |
| [`components/`](./components/) | Shared components and shadcn UI |
| [`features/`](./features/), [`hooks/`](./hooks/) | Feature modules and shared hooks |
| [`lib/`](./lib/), [`server/`](./server/) | Utilities, Firebase setup, and server-side logic |
| [`public/`](./public/) | Static assets |
| [`e2e/`](./e2e/) | Playwright tests |

[`AGENTS.md`](./AGENTS.md) is the AI-assistant baseline. The branch model uses `main` for stable releases
and `dev` for integration; feature and documentation branches start from `dev`.

## Adding shadcn components

Use the pinned preset, not an arbitrary registry:

```bash
npx shadcn@latest add <component-name>
```

```tsx
import { Button } from "@/components/ui/button";
```
