# CHANGELOG_AI.md

> Append-only. Newest entry at the top. Never rewrite history; add a corrective entry instead.
> Entry IDs are sequential (CHG-0001, CHG-0002, ...). Read the latest ID before assigning the next.

## [CHG-0035] Three-strike stop rule and orchestrator router mandate
- **Date:** 2026-11-19 21:03 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / AI agent process rules (`docs/RULES.md`, `AGENTS.md`, `.github/agents/orchestrator.agent.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`)
- **Task Ref:** user request (branch `docs/three-strike-rule` off `dev` 12ea25c)
- **Why:** Prevent agents from repeating unproductive attempts and clarify that the orchestrator routes and delivers work rather than executing specialist tasks.
- **What Changed:**
  - `docs/RULES.md` — added hard rule R1.9 requiring all agents to stop after more than 3 repeated attempts without new information or progress, return partial results, and escalate with findings, options, and a recommendation
  - `AGENTS.md` — added a Project Context pointer to R1.9
  - `.github/agents/orchestrator.agent.md` — defined the router/delivery mandate and the duty to surface specialist escalations instead of relaunching the same objective
  - `docs/PROJECT_STATE.md` — updated the Last Updated header with the process rule addition
  - `docs/CHANGELOG_AI.md` — this entry
- **DB / Infra Impact:** none. No application code, dependencies, env vars, Firebase config/rules, CI, or deployment target changed. No secrets committed.
- **Breaking?:** no.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm test` — PASS (31/31 tests across 5 files). Both commands passed on the docs branch; post-merge verification recorded in the dev merge result.
- **Rollback Plan:** revert the docs commit on `docs/three-strike-rule` or delete the branch before merge.
- **Follow-ups:** none.
- **Assumptions Made:** none.
- **Confidence:** High.

## [CHG-0033] Dependency patch/minor upgrade and non-breaking audit sweep
- **Date:** 2026-11-19 20:20 (UTC+7)
- **Type:** chore
- **Scope/Context:** A / dependencies, lockfile, maintenance policy (`package.json`, `package-lock.json`, `AGENTS.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`)
- **Task Ref:** TASK-0025 (branch `chore/dep-sweep` off `dev` 50f2ef8; user-redefined scope: dependency upgrade + audit sweep, replacing the stale auth/env E2E board description)
- **Why:** Apply all direct patch/minor updates, remediate semver-compatible security findings, and defer majors under risk R-4 without changing application behavior.
- **What Changed:**
  - `package.json` + `package-lock.json` — direct upgrades: `@base-ui/react` 1.8.0→1.9.0; `@playwright/test` 1.63.0→1.65.1; `@tailwindcss/postcss` 4.3.3→4.3.5; `@tanstack/react-table` 9.2.4→9.3.1; `cn` 0.4.0→0.5.2; `eslint-config-next` 16.3.6→16.4.6; `firebase` 13.0.0→13.4.0; `firebase-admin` 14.5.0→14.5.1; `lucide-react` 1.50.0→1.76.0; `next` 16.3.6→16.4.6; `prettier` 3.9.9→3.10.1; `radix-ui` 1.6.7→1.8.1; `react` 19.2.8→19.3.1; `react-dom` 19.2.8→19.3.1; `react-resizable-panels` 4.14.2→4.24.1; `recharts` 3.8.0→3.11.0; `shadcn` 4.21.1→4.23.0; `tailwindcss` 4.3.3→4.3.5; `vitest` 4.1.11→4.1.12. Existing exact pins for Next.js, React, React DOM, Playwright, eslint-config-next, and Vitest remain exact. Non-breaking transitive audit fixes were applied via `npm audit fix`.
  - `AGENTS.md` — Next.js dev tooling regenerated the managed agent-rules heading from `#` to `##`; no instruction content changed.
  - `docs/PROJECT_STATE.md` — §2 actual direct-version bumps, TASK-0025 DONE under its user-redefined scope, quarterly/per-release dependency cadence, §9 journal, Last Updated.
  - `docs/CHANGELOG_AI.md` — this entry.
  - **Deferred direct majors (unchanged):** `@testing-library/jest-dom` 7.0.1→8.0.0; `@types/node` 20.19.43→26.6.6; `@vitejs/plugin-react` 5.2.0→6.3.0; `eslint` 9.39.5→10.15.0; `typescript` 5.9.3→7.0.2. Each requires a separate ADR-backed task (risk R-4).
- **DB / Infra Impact:** none. No application code, tests, env vars, Firebase config/rules, or CI changed. No secrets committed.
- **Breaking?:** no known breakage. An attempted development-install batch including majors failed npm peer resolution; nothing from that failed command was applied, and the majors were then excluded. No forced or legacy-peer install was used.
- **Verification:** RUN: `npm outdated --long` — initial in-scope set classified and applied; final output lists only the five direct majors above. RUN: `npm audit` — initial 35 findings (1 critical, 12 high, 21 moderate, 1 low); after direct upgrades and `npm audit fix` (no `--force`), final 13 findings (4 high, 9 moderate). Residual chains: Firebase/Firestore `@grpc/grpc-js` advisories whose npm-proposed fix downgrades Firebase to 9.14.0; shadcn/ts-morph `minimatch` advisories whose proposed fix downgrades shadcn to 1.0.0; Google Cloud `glob`/`rimraf` transitive advisories requiring upstream compatible releases. RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors) before E2E and in the final sequential gate. RUN: `npm run lint` — PASS (0 errors, 15 pre-existing warnings) before E2E and in the final sequential gate. RUN: `npm test` — PASS (31/31 across 5 files) before and after audit fixes. RUN: `npm run test:e2e` — ATTEMPTED, NOT RUN (0 executed/passed): all 15 tests failed at browser launch because the Playwright 1.65.1 Chromium, Firefox, and WebKit executables are absent; no browser installation was performed. An E2E dev-server generation race temporarily caused a generated `.next` type mismatch and a transient lint `test-results` scandir error; both cleared in the final sequential gate and are not source failures. NOT RUN: `next build` — KI-5.
- **Rollback Plan:** `git revert` this commit to restore `package.json`/`package-lock.json`, the generated AGENTS heading, and docs; then run `npm install`.
- **Follow-ups:** create an ADR-backed major-upgrade task covering the five deferred packages and residual audit chains; install matching Playwright browsers before the next local E2E run.
- **Assumptions Made:** TASK-0025's explicit dependency-sweep scope replaces the stale board row. `npm outdated` reports latest majors for exact-pinned packages, but their latest minors/patches were checked and applied where available. No auth/env E2E tests are implied by this DONE status.
- **Confidence:** High for dependency/type/lint/unit results; residual audit remediation and browser behavior remain unverified for the reasons above.

## [CHG-0032] Deployment guide verification against the repo (degraded: static checks only)
- **Date:** 2026-11-19 20:03 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / deployment and backend onboarding (`docs/guides/HOW_TO_DEPLOY.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`)
- **Task Ref:** TASK-0024 (branch `docs/deploy-guide-review` off `dev` e475152; user-redefined scope: deployment guide verification, degraded to docs review + local static checks under risk R-3)
- **Why:** The guide predated CI, Firebase configuration, and Zod env validation, so a fork following it would miss required credentials and the separate Firestore/Storage rules deployment.
- **What Changed:**
  - `docs/guides/HOW_TO_DEPLOY.md` — corrected current-state claims; made Vercel fork setup, Node 20.9+, `npm install`, and `npm run build` explicit; enumerated exactly the nine required Firebase vars; prohibited emulator vars in Vercel; documented Next 16 Turbopack defaults and the empty `next.config.ts`; added a separate Firebase rules/index deploy command; corrected self-hosted/Docker guidance and conditional automatic deployment wording; replaced stale Prisma-era rollback guidance; added static-verification evidence and live-deploy checklist
  - `docs/PROJECT_STATE.md` — TASK-0024 DONE with degraded verification and remaining live gaps; journal entry; current branch and Last Updated refreshed
  - `docs/CHANGELOG_AI.md` — this entry
- **DB / Infra Impact:** none. No application code, dependencies, env values, CI, Firebase rules/config, or hosting integration changed; no deployment executed.
- **Breaking?:** no.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm test` — PASS (31/31 across 5 files). RUN: `npm run lint` — PASS (0 errors, 15 pre-existing warnings). RUN: static cross-check against `package.json`, `package-lock.json`, `.env.example`, `lib/env.ts`, `firebase.json`, `next.config.ts`, installed Next.js 16.3.6 docs/types, and `.github/workflows/ci.yml` — PASS; CI is the Linux production-build verification path (`npm install` → lint → typecheck → unit tests → `npm run build`). RUN: `firebase deploy --help` — CLI target syntax inspected only, no deploy. NOT RUN: live Vercel/Firebase deploy — no sandbox account confirmed (risk R-3); production UI, credentials, rules deployment, and rollback remain unverified. NOT RUN: `next build` locally — KI-5; no current CI run was claimed as a local build result. NOT RUN: `npm run test:e2e` — docs-only change and no deployed preview available.
- **Rollback Plan:** `git revert` this commit (docs only).
- **Follow-ups:** execute §2.3 with user-approved sandbox Vercel/Firebase projects; verify production client/Admin Firebase behavior and rules/index deployment; check the actual CI Build step for the deployed commit; verify Vercel rollback promotion.
- **Assumptions Made:** the user's deployment-review scope replaces the stale TASK-0024 onboarding/fresh-clone board description. Vercel project UI behavior is procedural guidance, not a claim that an integration was created or tested. No sandbox credentials or live Firebase project were assumed.
- **Confidence:** High for repo/static claims; Low for live deployment behavior until the follow-up is run.

## [CHG-0031] Fork-focused README quickstart and onboarding boundaries (docs-only)
- **Date:** 2026-11-19 19:56 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / onboarding documentation (`README.md`, `docs/CHANGELOG_AI.md`, `docs/PROJECT_STATE.md`)
- **Task Ref:** TASK-0023 (branch `docs/readme-fork-quickstart` off `dev` 9209d45; user-redefined scope: documentation-only fork quickstart, replacing the board's stale Firestore repository-pattern description)
- **Why:** New forks need an accurate, short setup path and a clear boundary between the installed boilerplate and project-specific Firebase work.
- **What Changed:**
  - `README.md` — REWRITTEN for fork onboarding: clone/install/env/dev quickstart, optional global firebase-tools emulator loop, included-vs-per-project table, first-fork checklist, verified Documentation Map links, and concise commands
  - `docs/PROJECT_STATE.md` — TASK-0023 marked DONE under its user-redefined documentation scope; Last Updated header refreshed; stale repository-pattern work explicitly left unimplemented
  - `docs/CHANGELOG_AI.md` — this entry
- **DB / Infra Impact:** none. No code, dependencies, environment variables, rules, or deployment configuration changed.
- **Breaking?:** no.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm test` — PASS (31/31 across 5 files, unchanged). RUN: README relative-link resolution check — PASS. NOT RUN: `npm run lint` — markdown-only change, no lintable files touched. NOT RUN: `next build` — KI-5 (Windows host type-check worker crash; CI covers builds). NOT RUN: `npm run test:e2e` — no UI change.
- **Rollback Plan:** `git revert` this commit (docs only).
- **Follow-ups:** decide a new task ID for Firestore repository-pattern implementation and `@firebase/rules-unit-testing`; TASK-0023 now tracks only this README documentation change. Validate the quickstart against a fresh clone under TASK-0024.
- **Assumptions Made:** TASK-0023's explicit user-prompt scope overrides the stale §8 board description; no repository-pattern code is implied or delivered.
- **Confidence:** High

## [CHG-0030] Firebase Auth recipe guide `docs/guides/HOW_TO_ADD_AUTH.md` (docs-only)
- **Date:** 2026-11-19 19:40 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / docs (`docs/guides/HOW_TO_ADD_AUTH.md`, `README.md`, `docs/guides/HOW_TO_ADD_FEATURES.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md`)
- **Task Ref:** TASK-0022 (branch `docs/auth-recipe` off `dev` 0bd191d; user-redefined scope: **documentation-only recipe** — PRD §4 keeps auth implementation per-project, so this task ships the tested-pattern guide, not an installed auth layer)
- **Why:** Forks need a canonical, verified recipe for wiring Firebase Auth (ADR-0015 direction) that stays consistent with the CHG-0029 emulator wiring pattern and the CHG-0028 rules skeleton, instead of re-deriving it per project.
- **What Changed:**
  - `docs/guides/HOW_TO_ADD_AUTH.md` — CREATED: 9-section recipe — when to use + Firebase Console prerequisites; client wiring (`getAuth` on the existing `lib/firebase.client.ts` singleton + `connectAuthEmulator` guarded by `getAuthEmulatorTarget()`/`runOnce` from `lib/emulator.ts`, matching HOW_TO_FIREBASE §4); `features/auth/` `AuthProvider` (`onAuthStateChanged`, typed context, mount inside `ThemeProvider` per `app/layout.tsx` conventions); two-layer route guarding (client `RequireAuth` UX guard vs Admin SDK `verifyIdToken` server verification with `runtime = "nodejs"` per ARCHITECTURE §4); demo `/login` swap (`signInWithEmailAndPassword`, FirebaseError → sonner toast mapping, removing the R-6 DEMO ONLY banner from CHG-0027); `firestore.rules` tie-in (exact commented EXAMPLE 1/EXAMPLE 2 blocks, `request.auth`); security notes (R3.8 never trust client uid, server-side token verification, emulator vars never in production); testing pointers (emulator auth, `@firebase/rules-unit-testing` deferred to TASK-0023). All snippets marked "adapt per project"
  - `README.md` — Documentation Map: linked the new guide under Guides
  - `docs/guides/HOW_TO_ADD_FEATURES.md` — §3 step 4 placement list: pointer to the auth recipe (natural spot — file placement)
  - `docs/PROJECT_STATE.md` — §8 (TASK-0022 DONE), §9 journal, Last Updated header; §6 ADR-0015 row untouched
  - `docs/CHANGELOG_AI.md` — this entry
- **DB / Infra Impact:** none. No code, no dependencies, no env vars — documentation only.
- **Breaking?:** no.
- **Verification:** docs-only change. RUN: API names verified against installed `node_modules` via grep on type sources — client `firebase@13.0.0`/`@firebase/auth@1.13.7`: `getAuth` (platform_browser/index.d.ts:27), `onAuthStateChanged` (core/index.d.ts:139), `signOut` (core/index.d.ts:181), `signInWithEmailAndPassword` (core/strategies/email_and_password.d.ts:139), `connectAuthEmulator` (core/auth/emulator.d.ts:40), `User` (model/public_types.d.ts:907), error codes `auth/invalid-credential` / `auth/invalid-email` / `auth/user-not-found` / `auth/too-many-requests` (core/errors.d.ts); admin `firebase-admin@14.5.0`: `getAuth` (auth/index.d.ts:45), `verifyIdToken` (auth/base-auth.d.ts:130) [R1.1 VERIFIED]. RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm test` — PASS (31/31 across 5 files, unchanged). NOT RUN: `npm run lint` — markdown-only change, no lintable files touched. NOT RUN: `next build` — KI-5 (Windows host type-check worker crash; CI covers builds). NOT RUN: `npm run test:e2e` — no UI change.
- **Rollback Plan:** `git revert` this commit (docs only).
- **Follow-ups:** per-project auth implementation (the recipe's consumer); TASK-0023 (Firestore repository pattern + `@firebase/rules-unit-testing` once real collections exist — the recipe defers rules testing there).
- **Assumptions Made:** (1) TASK-0022's user-prompt scope (docs-only recipe) overrides the stale §8 board row reading "login/session wiring; replaces demo login page" (precedent: CHG-0027/0028/0029); the actual login replacement is per-project work the recipe describes. (2) The guide deliberately shows a minimal email/password flow — other providers follow the same wiring per Firebase docs, left to the project. (3) `FirebaseError` is exported from `firebase/app` (verified: `node_modules/firebase/app/dist/app/index.d.ts` re-exports `@firebase/app`, which declares `FirebaseError`).
- **Confidence:** High

## [CHG-0029] Emulator Suite dev loop: `npm run emulators` + env-guarded client connect + HOW_TO_FIREBASE guide
- **Date:** 2026-11-19 19:35 (UTC+7)
- **Type:** feature (dev tooling) + docs
- **Scope/Context:** A / backend setup layer (`package.json`, `lib/firebase.client.ts`, `lib/firebase.admin.ts`, `lib/emulator.ts`, `lib/emulator.test.ts`, `docs/guides/HOW_TO_FIREBASE.md`, `README.md`, `docs/SCHEMA_DATABASE.md`)
- **Task Ref:** TASK-0021 (branch `feat/emulator-devloop` off `dev` 64be2d6; note: the §8 board row read "Firestore per-project files" — CHG-0028 already shipped those files as the default-deny skeleton, so the user redefined TASK-0021 to its remaining substance: the Emulator Suite dev-loop wiring the CHG-0028 follow-up explicitly deferred here; per-project collection rules remain checklist items 4+)
- **Why:** SCHEMA_DATABASE §1a mandates the Emulator Suite for local dev, and CHG-0028 wired the emulator config in `firebase.json` but left the actual dev loop unimplemented: no script to start the suite, no code path connecting the client SDK to it, and no documented CLI install convention (the CHG-0028 checklist item said "decide the convention in TASK-0021").
- **What Changed:**
  - `package.json` — ADDED script `"emulators": "firebase emulators:start"` — resolves the **global** firebase-tools binary (PATH) via npm's command lookup; no new dependency
  - `lib/emulator.ts` — CREATED: `parseHostPort()` (validates `host:port`, throws on malformed), `getFirestoreEmulatorTarget()` / `getAuthEmulatorTarget()` (null when unset = production default), `runOnce(key, fn)` (globalThis-flagged once-guard, HMR/Strict-Mode safe), `_resetEmulatorOnceForTests()`
  - `lib/firebase.client.ts` — EDIT: exports `firestore = getFirestore(firebaseApp)`; when `FIRESTORE_EMULATOR_HOST` is set, calls `connectFirestoreEmulator(firestore, host, port)` exactly once via `runOnce("firestore", ...)` (calling it twice on one instance throws, so the guard is load-bearing, not cosmetic). Doc comment points client Auth-emulator wiring to `runOnce` + `connectAuthEmulator` for TASK-0022
  - `lib/firebase.admin.ts` — EDIT: comment only — documents that the Admin SDK needs NO wiring: `FIRESTORE_EMULATOR_HOST` is read by `@google-cloud/firestore` (`build/src/index.js:614`) and `FIREBASE_AUTH_EMULATOR_HOST` by `firebase-admin/lib/auth/auth-api-request.js:2051` [VERIFIED in installed node_modules, R1.1]
  - `lib/emulator.test.ts` — CREATED (colocated, ADR-0010): 12 tests — parse happy paths, null-when-unset, malformed host/port rejection, env getter behavior, `runOnce` once-per-key / independent keys / reset. LIMITATION noted in-file: the real `connectFirestoreEmulator` call is not unit-tested (importing the firebase client SDK in jsdom is disproportionate); the guard logic it depends on is fully covered, and emulator boot is verified via the CLI below
  - `docs/guides/HOW_TO_FIREBASE.md` — CREATED: global install (`npm install -g firebase-tools`, verified 15.23.0), `npm run emulators`, UI at localhost:4000, which `.env` vars to uncomment, per-SDK wiring table, ⚠️ security note (emulator vars NEVER in production/Vercel — Admin SDK honors them automatically), `npx firebase` on-the-fly download documented as acceptable fallback
  - `README.md` — Documentation Map: linked HOW_TO_FIREBASE under Guides
  - `docs/SCHEMA_DATABASE.md` — §1a rule points at the new guide; §2 checklist item 3 marked done with the decided convention
  - `docs/PROJECT_STATE.md` — §8 (TASK-0021 DONE), §9 journal, Last Updated header
  - `docs/CHANGELOG_AI.md` — this entry
- **DB / Infra Impact:** none (no collections/indexes/rules touched; dev-tooling + docs only). No new dependencies — **firebase-tools is a documented GLOBAL install only, never a dependency** (protects install weight for every clone/CI run; `npx firebase` works as a download-on-the-fly fallback).
- **Breaking?:** no. With emulator vars unset (the default everywhere), `lib/firebase.client.ts` behaves identically to before plus one extra `getFirestore()` export.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm run lint` — PASS (0 errors; 15 pre-existing warnings on `dev`, none from new files). RUN: `npm test` — PASS (31/31 across 5 files; +12 emulator tests). RUN: `firebase emulators:exec --only firestore "echo EMULATOR_SMOKE_OK" --project demo-boilerplate` — PASS (firebase-tools 15.23.0 global; emulator started, script exited 0, clean shutdown — proves CHG-0028 config still boots after these changes). NOT RUN: `next build` — KI-5 (Windows host type-check worker crash; CI covers builds). NOT RUN: `npm run test:e2e` — no UI change.
- **Rollback Plan:** `git revert` this commit (removes the script, helpers, client wiring, guide, and docs edits).
- **Follow-ups:** TASK-0022 (Firebase Auth — add the `connectAuthEmulator` call in the auth feature module per HOW_TO_FIREBASE §4), TASK-0023 (Firestore repository pattern — rules-unit-testing with `@firebase/rules-unit-testing` once real collections exist).
- **Assumptions Made:** (1) TASK-0021's user-prompt scope overrides the stale §8 board row (precedent: CHG-0027/TASK-0017, CHG-0028/TASK-0020); the board row's per-project file scope was already delivered by CHG-0028. (2) `runOnce` flags live on `globalThis` so they survive Next dev HMR module re-evaluation; a full page reload re-runs init on a fresh JS context, which is correct. (3) Emulator vars stay read directly from `process.env`, not via `lib/env.ts` (carries forward CHG-0026's deliberate exclusion — local-dev-only concern, must never appear in production boot validation). (4) Client Auth-emulator connect is documented but not wired in code yet — no auth feature module exists (TASK-0022).
- **Confidence:** High

## [CHG-0028] Firestore starter files: default-deny rules + empty indexes + Storage rules + firebase.json (emulators wired)
- **Date:** 2026-11-19 19:45 (UTC+7)
- **Type:** feature (infra/security baseline) + docs
- **Scope/Context:** A / backend setup layer (repo root: `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`, `.gitignore`)
- **Task Ref:** TASK-0020 (user-redefined scope: "Firestore starter rules + indexes + firebase.json + storage.rules"; the §8 board row previously read "Server Action + Route Handler skeletons" — that scope is carried over as new TASK-0028; branch `feat/firestore-starter` off `dev` dc2c320)
- **Why:** The boilerplate is Firebase-only (ADR-0015) but shipped zero Firebase config/rules files, so a fork that started reading/writing Firestore would fall back to whatever default rules the Firebase Console provisions — and `firebase deploy` with no committed rules file is a silent security hole (risk R-2: shipping an insecure default). This is the **security baseline skeleton only**: default-deny with commented extension patterns; no real collections exist yet, so no real indexes are defined.
- **What Changed:**
  - `firestore.rules` — CREATED: `rules_version = '2'`, header "TEMPLATE — extend per project, test with Emulator Suite", default-deny `match /{document=**} { allow read, write: if false; }`, plus two commented example blocks (authenticated read/write pattern with `request.auth` + field validation via `request.resource.data`; owner-scoped pattern via `request.auth.uid == userId`)
  - `firestore.indexes.json` — CREATED: empty valid skeleton `{ "indexes": [], "fieldOverrides": [] }`; per-collection composite indexes are added when real queries land (SCHEMA_DATABASE §2/§4)
  - `storage.rules` — CREATED: `rules_version = '2'`, default-deny skeleton with a commented authenticated per-user upload example (size + content-type constraints shown)
  - `firebase.json` — CREATED: wires Firestore rules/indexes files + Storage rules; Emulator Suite config on Firebase default ports (firestore 8080, auth 9099, storage 9199, ui 4000), `singleProjectMode: true`
  - `.gitignore` — EDIT: added Firebase section: `.firebaserc`, `.firebase/`, `firebase-debug.log*`, `firestore-debug.log*`, `ui-debug.log*`, `database-debug.log*` (none were ignored before; verified the emulator run's `firestore-debug.log` is now covered via `git check-ignore`)
  - `docs/CHANGELOG_AI.md` — this entry
  - `docs/PROJECT_STATE.md` — §8 (TASK-0020 DONE + new TASK-0028 carrying the server-action scope), §9 journal, Last Updated header
  - `docs/SCHEMA_DATABASE.md` — §1a "Not installed" row updated + §2 checklist items 2/3 marked done (starter files exist), per-project items kept unchecked
- **DB / Infra Impact:** new committed config files for Firestore/Storage/emulators; no env vars, no dependencies (firebase-tools is used via `npx --no-install` / global install only — deliberately NOT added to package.json; CLI install convention lands with TASK-0021).
- **Breaking?:** no. Nothing references these files yet at runtime; deploy/emulator flows only.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors; unaffected, config-only change). RUN: `npm run lint` — PASS (0 errors; 15 pre-existing warnings, none from this change — rules/JSON files are not linted). RUN: `npm test` — PASS (19/19, unchanged — no new unit tests: these are static declarative config files with no executable logic to unit-test; their real test surface is rules behavior, which belongs to the Emulator Suite per project, TASK-0021+). RUN: `node -e "JSON.parse(...)"` — PASS for `firestore.indexes.json` + `firebase.json`. RUN: `npx firebase emulators:exec --only firestore,storage --project demo-boilerplate 'node -e "console.log(1)"'` — PASS (both emulators started → rules files compiled by the real rules runtimes; script exited 0; firebase-tools 15.23.0 via `npx --no-install`). NOT RUN: `next build` — KI-5 (Windows host type-check worker crash; CI covers builds). NOT RUN: `npm run test:e2e` — no UI change.
- **Rollback Plan:** `git revert` this commit (removes the 4 config files + `.gitignore` section + docs edits).
- **Follow-ups:** TASK-0021 (Emulator Suite tooling convention: document global firebase-tools install / decide dev dep; rules unit tests with `@firebase/rules-unit-testing` once real collections exist), TASK-0022 (Firebase Auth — the `request.auth` example blocks become live), TASK-0023 (Firestore repository pattern in `server/`), TASK-0028 (Server Action + Route Handler skeletons, carried over from the old TASK-0020 row).
- **Assumptions Made:** (1) TASK-0020's scope per the user prompt overrides the stale §8 board row (precedent: CHG-0027/TASK-0017); old scope carried to TASK-0028. (2) Emulator ports use Firebase documented defaults (8080/9099/9199/4000) — no host overrides added. (3) `singleProjectMode: true` is the current firebase-tools convention (15.23.0) and keeps multi-project forks explicit. (4) Storage emulator is wired even though no storage code exists yet — config-only, zero runtime cost, and the file set ships as one baseline. (5) `.firebaserc` is git-ignored (per-project alias binding, not boilerplate state).
- **Confidence:** High

## [CHG-0027] Error boundaries per route group + "DEMO ONLY" banner on the fake login page
- **Date:** 2026-11-19 19:15 (UTC+7)
- **Type:** feature (+ test, security-UX)
- **Scope/Context:** A / routing & UX (`app/`, `components/error-fallback.tsx`, `app/login/page.tsx`)
- **Task Ref:** TASK-0017 (branch `feat/error-boundaries`; note: the §8 board row for TASK-0017 originally read "Security/env audit pass" — user redefined the scope to this change; the audit is carried over as TASK-0027)
- **Why:** The boilerplate shipped zero error-handling route files, so any render error fell back to Next.js default UI off-theme, and unmatched URLs showed the default 404 (ARCHITECTURE.md §4 mandates `error.tsx`/`not-found.tsx`/`loading.tsx` per route group). Separately, the `/login` page performs fake auth (any credentials "work", toast says "Signed in (demo)") with no above-the-fold warning — risk R-6: forked projects could ship a deceptive login screen to real users.
- **What Changed:**
  - `components/error-fallback.tsx` — CREATED: shared client fallback UI (destructive icon tile, title/description, error `digest` shown when present, "Try again" → `retry()`, optional "Reset view" → `reset()`, "Home" link; `console.error` in `useEffect` with a TODO for a future reporting service). Props verified against installed `next@16.3.6` (`node_modules/next/dist/docs/.../error.md` + `dist/client/components/error-boundary.js`): boundaries receive `{ error: Error & { digest?: string }, retry, reset }`; `retry()` re-fetches + re-renders (docs-preferred), `reset()` clears the boundary without re-fetching
  - `app/error.tsx` — CREATED: root segment error boundary (client, thin wrapper over `ErrorFallback`)
  - `app/dashboard/error.tsx` — CREATED: dashboard-scoped variant ("Dashboard failed to load" copy) — the only segment where a scoped variant adds value; routes are flat (`/`, `/login`, `/dashboard`, `/map`, `/users`, `/settings`), no route groups exist, so none were invented (R1.5)
  - `app/not-found.tsx` — CREATED: root 404 (server component, shadcn `empty` + `button`, Compass icon, link back home)
  - `app/loading.tsx` — CREATED: root loading state (shadcn `skeleton` blocks, `aria-busy`)
  - `app/login/page.tsx` — EDIT: prominent `Alert` (destructive variant, TriangleAlert icon) above the login card: "DEMO ONLY — no real authentication. Any credentials work and nothing is verified or stored. Replace this page with a real auth flow (e.g. Firebase Auth) before shipping."
  - `app/error.test.tsx` — CREATED (colocated, ADR-0010): 4 tests — root fallback renders + digest shown, `retry()` wired, `reset()` wired, dashboard variant renders + retries
  - `app/not-found.test.tsx` — CREATED: 2 tests — 404 renders, link points at `/`
  - `e2e/not-found.spec.ts` — CREATED (local-only per ADR-0010): bogus URL returns HTTP 404 with the custom page, "Back to home" navigates to `/`
  - `docs/PROJECT_STATE.md` — §8 (TASK-0017 DONE + new TASK-0027 carrying the original security-audit scope), §9 journal, header (Last Updated + Current Branch)
- **DB / Infra Impact:** none. No new dependencies, no env vars.
- **Breaking?:** no. New route files only change fallback UX; the login banner is additive.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors; detached per KI-7). RUN: `npm run lint` — PASS (0 errors; 15 warnings, all pre-existing unused-import warnings on `dev`, none from new files). RUN: `npm test` — PASS (19/19: 4 files — error.test 4, not-found.test 2, env.test 10, button.test 3). NOT RUN: `next build` — KI-5 (Windows host type-check worker crash 0xC0000142; not a code error; CI on Linux covers the full build). NOT RUN: `npm run test:e2e` — Playwright e2e is local-only and requires manual browser run per ADR-0010; spec follows the existing home.spec.ts pattern.
- **Rollback Plan:** `git revert` this commit (removes the new route files, restores the un-badged login page).
- **Follow-ups:** TASK-0027 (security/env audit, carried over), TASK-0022 (replace the demo login with Firebase Auth — removes the need for the banner), wire an error-reporting service into `ErrorFallback`'s `useEffect` when observability lands. Chore: repo-wide `npm run format` drift (~36 files off Prettier style on `dev`) should be its own formatting commit.
- **Assumptions Made:** (1) Next 16 `retry` prop is available in production boundaries — [VERIFIED] via installed runtime source passing both `reset` and `retry` to the fallback component. (2) Only the dashboard segment merits a scoped error variant today; `/map`, `/users`, `/settings` fall through to the root boundary until they gain data dependencies. (3) Root `not-found.tsx` handles both `notFound()` calls and unmatched URLs (single root layout, no `global-not-found` needed).
- **Confidence:** High

## [CHG-0026] Zod env validation at boot + .env.example audit + env unit tests
- **Date:** 2026-11-19 18:55 (UTC+7)
- **Type:** feature (+ test, chore)
- **Scope/Context:** A / backend setup layer (`lib/env.ts`, `lib/firebase.client.ts`, `lib/firebase.admin.ts`, `.env.example`, `lib/env.test.ts`)
- **Task Ref:** TASK-0016 + TASK-0018 + TASK-0019 (user-approved `zod` install; branch `feat/env-validation`)
- **Why:** The Firebase initializers used hand-rolled missing-var guards (manual `if (!x)` checks) that validated nothing beyond presence. A Zod schema gives one canonical, aggregated, fail-fast boot validation for all 9 Firebase env vars (R3.6 fail loudly, R3.7 validate at the boundary), catches malformed values (private key without newlines, non-email client email), and gives `.env.example` a schema to stay in sync with.
- **What Changed:**
  - `package.json` + `package-lock.json` — ADDED dep: `zod ^4.6.7` (R3.10: purpose = runtime env/input validation; zod is the ecosystem standard, already implied by RULES R3.7; alternatives considered = @t3-oss/env-nextjs (rejected: task mandates plain zod, no extra wrapper dep), hand-rolled guards (rejected: what this change replaces))
  - `lib/env.ts` — CREATED: Zod schemas for the 6 public `NEXT_PUBLIC_FIREBASE_*` vars and 3 server-only vars (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` with loose email check, `FIREBASE_PRIVATE_KEY` with refine = must contain `\n`/`\n`-escaped newlines + transform unescaping `\\n` → `\n`). `parseEnv()` throws ONE aggregated error listing every issue; `getPublicEnv()`/`getServerEnv()` are lazy singletons (parse on first use, not import, so tooling/tests don't trip the throw); `_resetEnvCacheForTests()` exported for tests. Server-only separation matches `lib/firebase.admin.ts`: server vars are reachable only via `getServerEnv()`, which is consumed only by the server-only admin module (firebase-admin does not load in browser bundles)
  - `lib/firebase.client.ts` — EDIT: hand-rolled missing-var guard replaced by `getPublicEnv()`; same loud-failure behavior, now with Zod detail
  - `lib/firebase.admin.ts` — EDIT: hand-rolled guard + manual `\\n` unescape replaced by `getServerEnv()` (unescape now lives in the schema transform); doc comment refs updated ADR-0014 → ADR-0015
  - `.env.example` — EDIT (TASK-0018): synced against the schema (9 names, values still absent); added grouping comments with pointers to exact Firebase Console locations (Web app config object; service-account JSON fields `project_id`/`client_email`/`private_key`); added comment-only Emulator Suite group (`FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`) explicitly marked NOT validated by `lib/env.ts` and never for production
  - `lib/env.test.ts` — CREATED (TASK-0019, colocated per ADR-0010): 10 tests — happy path (public + server), missing var (public + server), aggregated multi-missing error, malformed private key (no newlines) rejected, malformed client email rejected, `\n` unescape transform, and 3 server-leak tests (PublicEnv has exactly the 6 NEXT_PUBLIC keys; public parse ignores server vars in the source; public/server schemas validate disjoint var sets)
  - `docs/PROJECT_STATE.md` — §2 Tech Stack (zod row), §8 Task Board (TASK-0016/0018/0019 DONE + full TASK-0016..0026 roadmap in 3 phases), §9 journal entry, Last Updated header
- **DB / Infra Impact:** new env var names: none (the 9 Firebase vars already existed); new optional comment-only vars in `.env.example`: `FIRESTORE_EMULATOR_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`. New runtime dependency: `zod`.
- **Breaking?:** no for correctly-configured projects (missing vars still throw loudly, with better messages). Behavior change: `FIREBASE_PRIVATE_KEY` without any newlines now throws (was silently accepted) — intentional validation tightening.
- **Verification:** RUN: `npx tsc --noEmit --incremental false` — PASS (0 errors). RUN: `npm run lint` — PASS (0 errors; 15 warnings, all pre-existing on `dev`, none from new files). RUN: `npm test` — PASS (2 files, 13 tests: 10 new env tests + 3 button smoke tests). NOT RUN: `next build` — KI-5 (Windows host type-check worker crash 0xC0000142; not a code error; CI covers the full build).
- **Rollback Plan:** `git revert` this commit + `npm uninstall zod` (restores hand-rolled guards in both firebase modules).
- **Follow-ups:** TASK-0017 / TASK-0020..TASK-0026 per the §8 roadmap; consider wiring `getServerEnv()` into a future `server/` service layer so Server Actions share the same validated env. CHG-0025 (uncommitted at session start) lives on branch `feat/env-validation` as a WIP commit — merge it into `dev` before/with this one so CHANGELOG_AI stays sequential.
- **Assumptions Made:** (1) Emulator vars stay optional/comment-only and are deliberately NOT in the Zod schema (they'd force a fourth "mode" into boot validation for a local-dev-only concern; SDKs read them directly). (2) Plain single-line private keys (real newlines, e.g. from a secrets manager) are accepted — refine accepts either form. (3) The PM roadmap (Phase 1 hardening / Phase 2 Firebase starter / Phase 3 onboarding+release) is recorded with one-line scope summaries; individual tasks get refined when picked up. (4) CHG-0025 predates this entry chronologically even though it is not yet on `dev` — ID order on `dev` will be restored when both branches merge.
- **Confidence:** High

## [CHG-0025] Kill stale Prisma/PostgreSQL defaults inherited by forked projects
- **Date:** 2026-11-19 18:10 (UTC+7)
- **Type:** docs (drift fix)
- **Scope/Context:** A / docs (ARCHITECTURE §3/§4, RULES §1, PROJECT_STATE §6/§8/§10)
- **Task Ref:** TASK-0015 (user report: "tiap load boilerplate buat project baru, by default dia ngebacanya ke prisma padahal udah migrasi full ke firebase")
- **Why:** CHG-0024 (ADR-0015) removed the Prisma/PostgreSQL code and deps, but three doc surfaces still told agents a Postgres-first story, so fresh forks kept "reading Prisma by default": (1) `ARCHITECTURE.md` §3 target structure listed `/prisma (or /drizzle)` and §4 rules mandated `prisma migrate` + an ORM runtime note; (2) `RULES.md` §1 priority 6 led with `prisma/schema.prisma` as the DB data-truth file; (3) ADR-0012 (PostgreSQL+pg primary) and ADR-0013 (Better Auth default) still carried status **Accepted**, making them look like standing decisions next to ADR-0015.
- **What Changed:**
  - `docs/ARCHITECTURE.md` — §3 `/prisma (or /drizzle)` row now marked as the PostgreSQL **archive path only** (`postgres-db` branch) and notes Firestore per-project files at repo root; §4 "Migrations" rule rewritten: no ORM/migrations on `dev`/`main`, Firestore schema via `firestore.rules` + `firestore.indexes.json`; §4 "Edge vs Node runtime" now references the Firebase Admin SDK instead of "the ORM/DB driver"
  - `docs/RULES.md` — §1 priority 6 (DB schema data truth) now Firebase-first (`firestore.rules`, `firestore.indexes.json`, `firebase.json`); `prisma/schema.prisma`/`/migrations` demoted to "PostgreSQL archive branch only"
  - `docs/PROJECT_STATE.md` — ADR-0012 status → Superseded by ADR-0015 (preserved on `postgres-db` branch); ADR-0013 status → Superseded by ADR-0015 (Firebase Auth; Better Auth/Clerk archived); §2 Tech Stack DB row now cites ADR-0015 (was ADR-0014); §8 Task Board + §10 Drift Log updated; Last Updated → CHG-0025
- **DB / Infra Impact:** none (docs-only; no code, deps, or schema touched).
- **Breaking?:** no.
- **Verification:** docs-only — `grep -i prisma` re-run after edits: remaining hits are historical (CHANGELOG_AI append-only entries), the Context A detection table in `ARCHITECTURE.md` (intentional generic detector), archive-branch pointers in `SCHEMA_DATABASE.md`/`CONTEXTS_B_C_D.md`, and superseded historical ADR rows — all expected. NOT RUN: `npm run lint` / `npm test` (no code changed).
- **Rollback Plan:** `git revert` this docs commit.
- **Follow-ups:** none — historical CHG-0015/0016/0020 entries stay untouched per append-only policy; agents reading top-down hit ADR-0015 first.
- **Assumptions Made:** the Context A detection table row "`prisma`, `drizzle-orm`, `pg`, ... → PostgreSQL" is kept intentionally — it detects foreign/legacy repos, not this repo's direction.
- **Confidence:** High

## [CHG-0024] Firebase-only backend: PostgreSQL archived to `postgres-db` branch (ADR-0015)
- **Date:** 2026-10-19 02:45 (UTC+7)
- **Type:** refactor (backend simplification) + docs (process updates)
- **Scope/Context:** A / backend setup layer (lib/, package.json, docs, CI workflow)
- **Task Ref:** TASK-0014 (user request: "update untuk docs serta README untuk diganti ke firebase bukan postgre dan juga untuk tambahan buat branch baru untuk keep penggunaan database menggunakan postgre"; follow-ups: "jangan gunakan ci ... cukup untuk menggunakan npm install", "tambahkan mentioning untuk membaca folder docs dalam AGENTS.md serta README.md untuk context aplikasi")
- **Why:** User mandate: simplify the boilerplate to a single backend (Firebase) since most new projects need managed auth/realtime; keeping PostgreSQL as a dormant alternative adds unused code and docs complexity. The `postgres-db` branch preserves the full dual-setup state for projects that explicitly need SQL.
- **What Changed:**
  - Branch `postgres-db` created from `dev` (7800906) and pushed to origin — snapshot of dual-setup state (PostgreSQL + Firebase both installed)
  - `package.json` + `package-lock.json` — REMOVED deps: `pg ^8.23.1`, `@types/pg ^8.23.1` (dev)
  - `lib/db.ts` — DELETED (PostgreSQL pool singleton)
  - `.env.example` — REWRITE: PostgreSQL `DATABASE_URL` section removed; Firebase-only env groups (client 6 + admin 3)
  - `docs/SCHEMA_DATABASE.md` — REWRITE: §1 Current State (Firebase-only), §1a Firebase Backend Setup (was §1b), §1b PostgreSQL Archive Branch (pointer to `postgres-db`), §2 checklist now Firestore-focused, §3 template now Firestore collection format
  - `docs/PROJECT_STATE.md` — EDIT: §2 Tech Stack (DB row → Firebase-only, Auth row → Firebase Auth), §5 env vars table (DATABASE_URL removed, Firebase rows now "yes" not "yes for Firebase path"), §6 ADR-0014 status → Superseded by ADR-0015, new ADR-0015 row, §8 Task Board (TODOs updated to Firebase-only, TASK-0014 marked DONE), §9 journal entry pending
  - `docs/PRD.md` — EDIT: §3 In Scope (DB setup layer → Firebase-only), §4 Out of Scope (PostgreSQL Phase 2+ removed; auth direction → Firebase Auth), §7 Backlog item 3 updated (PostgreSQL archived)
  - `docs/ARCHITECTURE.md` — EDIT: §1 NOTE rewritten (Firebase-only, not dual-setup), Context A declaration updated
  - `docs/guides/CONTEXTS_B_C_D.md` — EDIT: Context B pointer updated (SCHEMA_DATABASE §1a not §1b, PostgreSQL archived note added), drift note updated (§2 checklist not §1b)
  - `README.md` — EDIT: "not included" list now auth/Firestore/Cloud Functions (was database/ORM/auth/test runner), SCHEMA_DATABASE.md description updated; Documentation Map section now leads with "read these files first for application context"
  - `AGENTS.md` — EDIT: new "Project Context (read before any task)" section appended after the Next.js auto-generated block — mandates reading `docs/ARCHITECTURE.md`, `docs/RULES.md`, `docs/PROJECT_STATE.md`, `docs/CHANGELOG_AI.md` at session start; lists supporting docs; notes Firebase-only backend (ADR-0015)
  - npm ci → npm install sweep (user mandate: some dependencies fail under `npm ci`): `.github/workflows/ci.yml` (`run: npm ci` → `run: npm install`), `docs/PRD.md` NFR-2 ("`npm install` reproducible"), `docs/RULES.md` R7.17 step 5 (fresh-clone smoke test now runs `npm install`), `docs/guides/HOW_TO_DEPLOY.md` §5 step 4, `docs/guides/HOW_TO_DEBUG.md` (Windows long-paths tip). Historical CHANGELOG_AI/PROJECT_STATE journal entries mentioning `npm ci` left untouched (append-only policy)
- **DB / Infra Impact:** no DB instance provisioned (Firebase still needs a console project + env vars). PostgreSQL local instance no longer needed.
- **Breaking?:** yes — any project relying on `lib/db.ts` or `pg` will break. Mitigation: restore from `postgres-db` branch or pin to commit 7800906.
- **Verification:** `npx tsc --noEmit` — RUN, PASS (0 errors). `npm run lint` / `npm test` / CI — NOT RUN locally (KI-5/KI-7 host quirks; CI runs on push).
- **Rollback Plan:** `git checkout postgres-db -- lib/db.ts package.json package-lock.json .env.example docs/SCHEMA_DATABASE.md docs/PROJECT_STATE.md docs/PRD.md docs/ARCHITECTURE.md docs/guides/CONTEXTS_B_C_D.md README.md && npm install`
- **Follow-ups:** none (ADR-0015 is the standing decision; PostgreSQL revival is a deliberate per-project action)
- **Assumptions Made:** "keep penggunaan database menggunakan postgre" = archive branch, not delete forever — confirmed via follow-up question (Option A: snapshot state sekarang apa adanya)
- **Confidence:** High

## [CHG-0023] R7.17 gap fix: fresh-clone install smoke test (npm ci) added to the release checklist
- **Date:** 2026-10-06 00:55 (UTC+7)
- **Type:** docs (process fix)
- **Scope/Context:** A / docs (RULES §8.4, HOW_TO_DEPLOY §5)
- **Task Ref:** Follow-up to TASK-0013 / CHG-0022 (user caught the gap: no install-verification phase in the release checklist)
- **Why:** CHG-0022's R7.17 checklist verified typecheck in the maintainer's working tree, which inherits a stale `node_modules` from `dev` — a fresh clone could fail `npm ci`/`npm install` (lockfile drift, missing tracked files, over-broad `.gitignore`) and the release would still pass. PRD NFR-2 ("deterministic installs: `npm ci` reproducible") demands the template proves it installs from zero before every release PR.
- **What Changed:**
  - `docs/RULES.md` — EDIT R7.17: new step 5 = fresh-clone install smoke test (clone the release branch into a temp dir / `git worktree add`, run `npm ci` + `npx tsc --noEmit` **inside the clone**, detached per KI-7); old verify step renumbered to step 6 and now points at the clone; temp clone deleted afterwards
  - `docs/guides/HOW_TO_DEPLOY.md` — EDIT §5: release flow now has 7 steps; new step 4 = the fresh-clone smoke test, referencing R7.17 step 5
- **DB / Infra Impact:** none (documentation only)
- **Breaking?:** no — additive checklist step; future release sessions must run it before the release PR
- **Verification:** docs-only; cross-refs checked (R7.17 step numbering vs HOW_TO_DEPLOY step 4, KI-7, KI-5)
- **Rollback Plan:** `git revert` this commit restores the 5-step R7.17 and 6-step HOW_TO_DEPLOY §5; CHANGELOG_AI entries stay (append-only)
- **Follow-ups:** v0.1.0's `release/v0.1.0-template` branch predates this rule — the pending v0.1.0 PR does NOT include the smoke test; apply it starting from the next release (v0.2.0+). Optionally the user can run a one-off manual fresh-clone check before merging v0.1.0
- **Assumptions Made:** `npm ci` (not `npm install`) is the smoke-test command because it is strict against the committed lockfile (NFR-2) — a clean `npm ci` is stronger evidence than a forgiving `npm install`
- **Confidence:** High

## [CHG-0022] Repeatable release flow: RULES §8.4 (R7.15–R7.19), R7.5 amendment, HOW_TO_DEPLOY §5 template model
- **Date:** 2026-10-06 00:40 (UTC+7)
- **Type:** docs (process)
- **Scope/Context:** A / docs (RULES, HOW_TO_DEPLOY, PROJECT_STATE)
- **Task Ref:** TASK-0013 (user mandate: after every `dev` merge, AI must ask about starting release prep to `main`, then run the same fresh-release-branch + template-cleanup pattern)
- **Why:** The v0.1.0 release pattern (CHG-0021) was executed ad hoc — nothing in the rules required it to repeat. Codifying it makes every future template release follow the identical protocol and keeps `main` always shippable as a fresh boilerplate while `dev` keeps its living docs (two-faces design).
- **What Changed:**
  - `docs/RULES.md` — ADD §8.4 "Release Flow Rules": R7.15 (post-merge release prompt — mandatory), R7.16 (fresh `release/vX.Y.Z-template` branch per release, cut from `dev`, never reused), R7.17 (template cleanup checklist, same as v0.1.0: gitignore local-only rules, `git rm --cached` untrack, PROJECT_STATE reset to empty template, docs de-branding sweep, typecheck), R7.18 (`main` is a one-way export — never merged back into `dev`), R7.19 (release PR executed by the user only)
  - `docs/RULES.md` — EDIT R7.5: clarified that the AI never *executes* the `dev` → `main` PR, but the R7.15 post-merge release prompt is the standing exception — asking is required, executing is forbidden (user mandate 2026-10-03 preserved; new mandate 2026-10-06 layered on top)
  - `docs/guides/HOW_TO_DEPLOY.md` — EDIT §5: replaced the old local-merge instructions (`git checkout main && git merge dev`, which violated R7.1) with the template release model (6 steps, R7.15–R7.19)
  - `docs/PROJECT_STATE.md` — EDIT: KI-7 added (host npm-detached-execution quirk, promoted from CHG-0021 follow-up), TASK-0013 board entry + journal, TASK-0012 step 10 closed (release prep done via CHG-0021), Last Updated stamp
- **DB / Infra Impact:** none (documentation only)
- **Breaking?:** no — but process-breaking for future sessions: skipping the R7.15 post-merge prompt is now a rule violation, and the old `git checkout main && git merge dev` flow from HOW_TO_DEPLOY §5 is explicitly retired
- **Verification:** docs-only change; no typecheck needed (no code touched). Markdown structure reviewed section-by-section; §8.4 placement confirmed after §8.3, checklist numbering verified
- **Rollback Plan:** `git revert` this commit — restores pre-§8.4 RULES.md (R7.5 original wording), HOW_TO_DEPLOY §5 local-merge flow, PROJECT_STATE pre-TASK-0013 state; CHANGELOG_AI entries stay (append-only)
- **Follow-ups:** (1) v0.1.0 PR (`release/v0.1.0-template` → `main`) still awaiting user execution — CHG-0022 lands on `dev` and does not affect that PR; (2) stale `stash@{0}` decision still pending; (3) after the v0.1.0 PR merges, RULES §8.4 should be re-applied on the NEXT release branch so the template's copy of RULES.md also contains the release-flow rules (or a template-ified variant of them)
- **Assumptions Made:** (1) "lakukan hal yang sama buat branch baru untuk release" = release model A (fresh `release/vX.Y.Z-template` branch per release, cut from `dev`, cleanup only on the release branch) — confirmed by user via option A. (2) The R7.15 prompt fires when a `dev` merge session wraps up; it does not auto-start release prep — the user's answer decides. (3) KI-7 wording covers the detached-execution quirk without blocking future CI-verified work.
- **Confidence:** High

## [CHG-0021] v0.1.0 template release prep: finalize docs/AGENTS/README, untrack local-only AI logs
- **Date:** 2026-10-05 23:55 (UTC+7)
- **Type:** chore (release)
- **Scope/Context:** A / docs + .gitignore (template release layer)
- **Task Ref:** Release prep for v0.1.0 (user request: dedicated release branch to `main`, local-only gitignore for CHANGELOG_AI + CONTEXTS_B_C_D, fresh start for new projects)
- **Why:** `main` must ship as a clean template for cloning into new projects — no internal boilerplate session history (CHG log, contexts reference), with a fresh PROJECT_STATE for the forked project to own.
- **What Changed:**
  - Branch `release/v0.1.0-template` off `dev` (b420e3b) — template-only work never touches `dev`'s living docs
  - `.gitignore` — EDIT: added local-only rules for `docs/CHANGELOG_AI.md` + `docs/guides/CONTEXTS_B_C_D.md`
  - `docs/CHANGELOG_AI.md`, `docs/guides/CONTEXTS_B_C_D.md` — UNTRACKED (`git rm --cached`; files kept on disk locally)
  - `docs/PROJECT_STATE.md` — REWRITTEN as a clean template: fresh ADR index (upstream decisions re-keyed as ADR-0001..0005), empty KI/task board/journal/drift, per-project TODO onboarding list
  - `AGENTS.md` — EDIT: Docs Map notes the two local-only files (recreate from templates on fresh clone); boot sequence treats a missing CHANGELOG_AI as "no history", not an error
  - `docs/RULES.md` — EDIT: §6.2 now includes the CHANGELOG_AI header template (file header + first-entry guidance) for fresh clones
  - `docs/guides/HOW_TO_WRITE_DOCS.md` — EDIT: new §0 "Template policy: local-only files" + map updated (AGENTS.md, local-only markers)
  - `README.md` — REWRITE of header/stack: new-project quickstart steps, DB pick-one stack row, local-only notes on the docs map
  - `docs/SCHEMA_DATABASE.md`, `docs/ARCHITECTURE.md` — EDIT: dangling refs to the untracked CONTEXTS file now point to SCHEMA_DATABASE.md §1b
  - `app/page.tsx` — EDIT: landing copy no longer names CHANGELOG_AI (local-only now)
- **DB / Infra Impact:** none (no code behavior changed; typecheck re-verified)
- **Breaking?:** no for consumers; `main` after merge will differ from `dev` BY DESIGN (template vs maintenance face) — future template releases should branch off `dev` the same way and re-apply this commit's pattern
- **Verification:** `npx tsc --noEmit` PASS (RUN, detached; 0 errors) · `git status` clean · both local-only files confirmed present on disk after `git rm --cached` · `npm run lint` NOT RUN (docs+one string literal changed only; CI covers it)
- **Rollback Plan:** `git checkout dev -- docs/PROJECT_STATE.md docs/RULES.md docs/guides/HOW_TO_WRITE_DOCS.md docs/SCHEMA_DATABASE.md docs/ARCHITECTURE.md AGENTS.md README.md app/page.tsx .gitignore` on the release branch, then `git add` the two untracked files back (`git add -f docs/CHANGELOG_AI.md docs/guides/CONTEXTS_B_C_D.md`)
- **Follow-ups:** (1) user executes the PR (release/v0.1.0-template → main) — AI must not; (2) after merge, decide whether `dev` keeps the full living docs (recommended: yes) — template releases are one-way exports; (3) stale `stash@{0}` decision still pending; (4) new KI candidate: npm/tsc must run detached on this host
- **Assumptions Made:** ADR renumbering in template PROJECT_STATE (ADR-0012/0014/0013 → template ADR-0002/0003/0004) is a documentation re-key for the forked project's clean sequence — not a change to the boilerplate's own ADR history on `dev`
- **Confidence:** High

## [CHG-0020] DB setup layer: PostgreSQL Phase 1 + Firebase alternative (ADR-0014)
- **Date:** 2026-10-05 23:10 (UTC+7)
- **Type:** feature
- **Scope/Context:** A / lib + docs (backend setup layer)
- **Task Ref:** TASK-0012 (user request: "DB layer sampai setup aja + tambahkan setup firebase, kemungkinan pilih salah satu dari 2")
- **Why:** User wants the boilerplate to ship a ready-to-use setup layer for BOTH backend choices (PostgreSQL primary per ADR-0012, Firebase alternative per new ADR-0014) so a future project only fills in env vars and writes feature code — schema/migrations/auth stay per-project.
- **What Changed:**
  - `package.json` + `package-lock.json` — ADDED deps: `pg ^8.23.1`, `firebase ^13.0.0`, `firebase-admin ^14.5.0`; devDeps: `@types/pg ^8.23.1` (R3.10: purpose = each is the canonical driver/SDK for its documented backend path; alternatives = Prisma/Drizzle documented but not chosen per ADR-0012; no lighter option exists for the Firebase path)
  - `lib/db.ts` — CREATED: `pg.Pool` singleton stored on globalThis (dev hot-reload safe), lazy connections, loud `DATABASE_URL` guard (fails at import, not mid-request)
  - `lib/firebase.client.ts` — CREATED: browser-safe Firebase Web SDK init from 6 `NEXT_PUBLIC_FIREBASE_*` vars, `getApps()` double-init guard, loud missing-env guard
  - `lib/firebase.admin.ts` — CREATED: server-only Admin SDK init from service account env (incl. `\n` unescape for `FIREBASE_PRIVATE_KEY`), default-app reuse guard, loud missing-env guard
  - `.env.example` — EDIT: `DATABASE_URL` now marked used (Phase 1); added Firebase client (6 public) + admin (3 server-secret) env groups, names only (NFR-4)
  - `docs/SCHEMA_DATABASE.md` — EDIT: §1 Current State rewritten (setup installed, no schema yet, one-backend rule); §1a Phase 1 → **Done** (CHG-0020); NEW §1b "Firebase Alternative Setup (ADR-0014)" — installed pieces, per-project files list, Context B inherited rules, auth mapping (Firebase path → Firebase Auth, not Better Auth)
  - `docs/PROJECT_STATE.md` — EDIT: §2 Tech Stack (DB primary/alternative rows + auth direction note), §5 env vars (10 rows), §6 ADR-0014 added (Accepted), §8 Task Board (DB TODO split into Phase 2+ / Firebase files / auth TODO updated; TASK-0012 DONE), §9 Task Journal TASK-0012 added, Last Updated → CHG-0020
  - `docs/PRD.md` — EDIT: §3 In Scope (DB setup layer + testing stack added), §4 Out of Scope rewritten (schema/migrations per-project; auth direction updated per ADR-0014), §7 Backlog items 3/4/5/6 marked done/closed
  - `docs/ARCHITECTURE.md` — EDIT: §1 NOTE added — both `pg` and `firebase` deps present is NOT a hybrid context (setup layer for both choices, ADR-0014); Context A declaration updated
  - `docs/guides/CONTEXTS_B_C_D.md` — EDIT: Context B slimmed — pointer to `docs/SCHEMA_DATABASE.md` §1b as canonical Firebase guidance + drift note (init modules at repo root `lib/`, per-project files not in boilerplate); behavioral rules retained as reference
- **DB / Infra Impact:** no DB instance provisioned (Postgres still needs to exist at localhost + `DATABASE_URL` set; Firebase needs a console project + env vars). No new external services wired.
- **Breaking?:** no — additive only; no existing code imports these modules; env vars remain unset by default so nothing initializes at build/dev time (guards throw only when a module is actually imported)
- **Verification:** `npx tsc --noEmit` — RUN: **PASS** (0 errors; executed detached due to host terminal killing foreground node/npm processes). `npm run lint` — RUN: **PASS** (0 errors, 15 pre-existing warnings in app/components — none in the new lib/ files). `npm test` (vitest run) — RUN: **PASS** (3/3). Local build skipped (KI-5: STATUS_DLL_INIT_FAILED — rely on CI for the full build).
- **Rollback Plan:** `git revert` the feature commit(s); remove `pg`/`firebase`/`firebase-admin`/`@types/pg` via `npm uninstall`; ADR-0014 row removal restores ADR-0012-only direction
- **Follow-ups:** npm on this host stalls in foreground shells — long commands need detached execution (`start "t" cmd /c ...` with flag-file markers); candidate for a new KI (matches the CHG-0017 downloader-stall note). Version bump 0.0.1 → 0.1.0 + PR dev → main = release step (user-executed per ADR-0009/R7.5)
- **Assumptions Made:** (1) "setup aja" = install deps + init modules + env example + docs, no schema/migrations/rules files. (2) firebase-admin installed now (not deferred) because the user asked for setup of "firebase" without qualification, and server-side token verification is the documented Context B pattern. (3) `firebase ^13.0.0` / `firebase-admin ^14.5.0` resolved by npm as current stable.
- **Confidence:** High

## [CHG-0019] ADR-0013 accepted; TASK-0010 closed as skipped by user decision
- **Date:** 2026-10-05 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / documentation (decisions closure)
- **Task Ref:** TASK-0010, TASK-0011 (follow-up to CHG-0018)
- **Why:** User decisions received on both open items from CHG-0018: (1) ADR-0013 (Better Auth default / Clerk opt-in / Auth.js excluded) confirmed → status Proposed → **Accepted**. (2) TASK-0010 (branch protection on `main`, blocked behind GitHub Pro for private repos) → user chose option (c) **skip protection**; the manual release gate is deemed sufficient.
- **What Changed:**
  - `docs/PROJECT_STATE.md` — ADR-0013 status: Proposed → **Accepted (user-confirmed 2026-10-05, CHG-0019)**. KI-6 → **CLOSED** (user decision; standing mitigation = manual release gate per ADR-0009/R7.5; revisit triggers recorded: repo goes public / GitHub Pro upgrade / added collaborators). Task Board: TASK-0010 → DONE-closed-as-SKIPPED; TASK-0011 note updated to Accepted; new TODO row for the future auth layer (mirrors the DB-layer TODO pattern — triggers only when a real project needs auth). Last Updated → CHG-0019.
- **DB / Infra Impact:** none (docs only)
- **Breaking?:** no

## [CHG-0018] ADR-0013: auth direction researched (Better Auth default, Clerk opt-in); TASK-0010 documented blocked
- **Date:** 2026-10-05 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / documentation (auth planning + repo ops)
- **Task Ref:** TASK-0010, TASK-0011 (from the STEP 0 + follow-up plan)
- **Why:** (1) TASK-0011 called for research + an ADR on the future auth direction so projects inherit a decided path (mirroring ADR-0012 for the DB). (2) TASK-0010 hit a hard external blocker that must be recorded, not silently dropped.
- **What Changed:**
  - `docs/PROJECT_STATE.md` — NEW ADR-0013 row (status **Proposed**, awaiting user confirmation): **Better Auth** as documented default (self-hosted library, "auth lives inside your app", works with own PostgreSQL → aligns with ADR-0012's local-first no-ORM stance; credentials + email verification + sessions built in; 50+ plugins incl. passkey/2FA/organizations; project joining Vercel; ~12.6M weekly downloads); **Clerk** as opt-in SaaS alternative (prebuilt UI + dashboard, free up to 50K MRU/app, Pro from $20/mo, user data hosted in Clerk's cloud); **Auth.js/NextAuth v5 NOT recommended** — still `next-auth@5.0.0-beta` and the project itself now redirects to Better Auth ("The Auth.js project is now part of Better Auth"). No packages installed — implementation triggers only when a real project needs auth.
  - `docs/PROJECT_STATE.md` — Task Board: TASK-0011 → DONE; TASK-0010 → BLOCKED (new KI-6): GitHub API 403 "Upgrade to GitHub Pro or make this repository public" — branch protection is a paid/private-only feature on GitHub Free. Unblock options recorded (GitHub Pro / public repo / skip; ADR-0009's user-owned release gate is the interim mitigation). Last Updated → CHG-0018.
- **DB / Infra Impact:** none (docs only)
- **Breaking?:** no

## [CHG-0017] TASK-0008/0009 done: CI verified green + `.env.example` + E2E full browser matrix
- **Date:** 2026-10-05 (UTC+7)
- **Type:** chore / docs
- **Task Ref:** TASK-0008, TASK-0009 (from the STEP 0 + follow-up plan)
- **Why:** Close out the boilerplate hardening steps that were pending after CHG-0016: verify the CI pipeline is actually green, resolve KI-4 (`.env.example`), and unblock local E2E on all three browsers (previously chromium-only because firefox/webkit weren't installed).
- **What Changed:**
  - STEP 0 (pre-task): CHG-0016 docs committed (`ea05b49`) on `feat/flow-polish`, merged into `dev` (`12727c8`), pushed; `dev` synced with `origin/dev` (remote already had PR #1 with CHG-0015, so the merge carried only the CHG-0016 delta)
  - TASK-0008 — verification only (no new files): existing `.github/workflows/ci.yml` (from CHG-0014) runs `npm ci` + lint + typecheck + unit + build on push/PR to `main`/dev`; run `37312965385` on `dev` completed **success** (2026-10-05). E2E stays local-only per ADR-0010.
  - `.env.example` — CREATED (KI-4 resolved): header warns never to commit secrets (NFR-4); single reserved var `DATABASE_URL` kept comment-only ("reserved per ADR-0012, Phase 1") with the expected `postgresql://` format; `.gitignore` negation `!.env.example` verified working
  - TASK-0009 — Playwright browsers: firefox 155.0 (v1543) + WebKit 26.6 (v2359) installed into `%LOCALAPPDATA%\ms-playwright`; local E2E full matrix (chromium + firefox + webkit, 4 specs each) run verified **12/12 passed (13.3s)**. Note: the node downloader stalled repeatedly on this host; browsers were fetched via curl + manual extract, then `npx playwright install` re-validated (firefox accepted, webkit re-downloaded cleanly through the official installer).
  - `docs/PROJECT_STATE.md` — EDIT: §5 env vars table now lists `DATABASE_URL` (reserved); KI-4 → RESOLVED; Task Board: TASK-0008/0009 → DONE, TASK-0010/0011 → TODO; Last Updated → CHG-0017
- **DB / Infra Impact:** none (no app dependencies added; browsers are local dev machine tooling)
- **Breaking?:** no

## [CHG-0016] DB direction revised: PostgreSQL local + pg driver as default (docs only, ADR-0012)
- **Date:** 2026-10-03 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / documentation (DB planning)
- **Task Ref:** user request (follow-up to ADR-0011 / TASK-0007)
- **Why:** The user mandated that the Prisma phases will NOT be implemented and remain docs-scope, but the primary DB direction changes to a **local PostgreSQL** instance (Prisma stays only as an alternative option). ADR-0011's Prisma-first wording no longer matched the intended direction.
- **What Changed:**
  - `docs/SCHEMA_DATABASE.md` — §1 intro + §1a retitled "Phased PostgreSQL (Local) Prep Plan": decision now **PostgreSQL local + `pg` driver, no ORM by default** (ADR-0012); Phase 1 scope now `pg` + `@types/pg` + `lib/db.ts` `pg.Pool` singleton; Phase 2 now plain SQL migrations in `/db/migrations` (runner script) instead of `prisma migrate`; Phase 3 unchanged (repositories `/server`, Zod, cache revalidation); Prisma/Drizzle kept as documented alternative paths in §2 checklist; new local-first rule (Postgres at `localhost`, native or Docker; hosted = only connection string changes). All phases remain **Not started** — documentation-only.
  - `docs/PROJECT_STATE.md` — ADR-0011 status → "Superseded by ADR-0012"; new ADR-0012 row; Task Board TODO updated; Last Updated → CHG-0016
  - `docs/PRD.md` — Out of Scope §4 + Backlog item 3 updated to the PostgreSQL-local default (ADR-0012)
- **DB / Infra Impact:** none (docs only; no packages installed, no code added, no DB provisioned)
- **Breaking?:** no (documentation direction change only; no consumers)
- **Verification:** docs-only change — cross-checked every Prisma-first reference in `docs/SCHEMA_DATABASE.md`, `docs/PRD.md`, `docs/PROJECT_STATE.md` for consistency with ADR-0012. Historical CHG-0015 entry left as-is (append-only policy). `ARCHITECTURE.md` line 13/57/68 already describe ORM-agnostic patterns (`pg` listed; `/prisma (or /drizzle)` as future folder) — left untouched, no drift.
- **Rollback Plan:** `git revert` this docs commit; ADR-0012 row removal restores ADR-0011 as active
- **Follow-ups:** none (phases intentionally deferred until a real project needs them)
- **Assumptions Made:** "postgres local" = primary path is a local PostgreSQL instance (localhost, native or Docker) accessed via `pg` driver; Prisma/Drizzle remain opt-in alternatives requiring an ADR if chosen — confirmed with the user (Option B)
- **Confidence:** High

## [CHG-0015] Flow polish: docs merge, avatar fix, notifications, chart variety, Leaflet map, DB prep docs
- **Date:** 2026-10-03 (UTC+7)
- **Type:** feature (demo UX) + fix + docs
- **Scope/Context:** A / app shell, landing, login, dashboard, new `/map` route, agent docs, DB planning
- **Task Ref:** user request (TASK-0007)
- **Why:** The demo app needed end-to-end polish: agent docs were split across two entry files, the sidebar avatar broke on icon-collapse, the notification bell was inert, landing↔app flows leaked into each other, the dashboard showed only one chart type, and there was no map demo. Additionally, the user mandated recording the Prisma/Postgres direction as documentation only — no DB code in the boilerplate yet.
- **What Changed:**
  - **Docs consolidation:** `AGENT_MASTER_SKILL.md` merged into `AGENTS.md` (new "Master Skill" section: boot sequence, conflict rules, quick-start prompts); old file removed via `git rm`; references updated in `README.md`, `docs/RULES.md`, `docs/ARCHITECTURE.md`
  - **Avatar fix (`components/app-shell.tsx`):** sidebar footer user item rebuilt per shadcn sidebar convention — `SidebarMenuButton size="lg"` with `Avatar` + `DropdownMenu` (Profile / Settings / Sign out). Root cause: default-size button (h-8) + `size-8! p-2!` left a 16px content box that clipped on icon-collapse
  - **Notifications (`components/app-shell.tsx`):** Bell button now opens a `Popover` with a `ScrollArea` list of 4 mock notifications, unread dots, unread badge count, and "Mark all read" (state from a local `initialNotifications` mock)
  - **Flow separation:** landing "Get started" + all CTAs → `/login`; landing footer links → `/login` only; "Landing" removed from app-shell nav and `GlobalSearch` index (replaced by a `/map` entry); `app/login/page.tsx` footer link fixed (was pointing to `/settings`)
  - **Dashboard charts (`app/dashboard/page.tsx`):** existing BarChart kept (YAxis added); added LineChart (trend), stacked AreaChart (cumulative), PieChart (traffic share) — all via `components/ui/chart.tsx` with legends, theme tokens
  - **Map page (NEW):** `npm install leaflet@^1.9.4 react-leaflet@^5.0.0` + `@types/leaflet` (dev). `components/map-view.tsx` — client-only Leaflet view (CARTO light/dark tiles via `next-themes`, `L.divIcon` markers). `app/map/page.tsx` — loads it via `next/dynamic` with `ssr: false` (Leaflet touches `window` at import), location list sidebar with status badges + selection sync, OSM deep-link button
  - **E2E (`e2e/home.spec.ts`):** rewritten — landing CTA → `/login`, login submit → `/dashboard`, map page renders locations + `.leaflet-container`; 4/4 pass (chromium)
  - **DB prep docs (ADR-0011):** `docs/SCHEMA_DATABASE.md` §1a — phased Prisma/PostgreSQL plan (Phase 0 done: docs only; Phases 1–3 trigger on real project need). **No DB packages installed, no DB code added.**
  - **Docs:** `docs/PROJECT_STATE.md` (ADR-0011, Maps row in Tech Stack, Task Board TASK-0006/0007, journal TASK-0007), `docs/ARCHITECTURE.md` (route map incl. `/map`, Maps rule)
- **DB / Infra Impact:** none (Leaflet runs fully client-side; DB direction documented only — see ADR-0011)
- **Breaking?:** no (demo pages; `AGENT_MASTER_SKILL.md` deletion is internal — `AGENTS.md` now carries the same content)
- **Verification:** RUN: `npx tsc --noEmit` → clean. RUN: `npm run lint` → 0 errors. RUN: `npx playwright test --project=chromium` → 4/4 passed (landing brand, landing CTA→login, login→dashboard, map page). NOT RUN: firefox/webkit E2E (browser download interrupted in this environment — `npx playwright install firefox webkit` needed); interactive tile/marker check (visual)
- **Rollback Plan:** `git revert` the merge commit; `npm uninstall leaflet react-leaflet && npm uninstall -D @types/leaflet`
- **Follow-ups:** install firefox/webkit Playwright browsers when network allows and run the full local matrix; replace notification mock with a real data source when the API layer lands
- **Assumptions Made:** react-leaflet v5 (React 19 compatible) per user approval; CARTO basemaps acceptable for demo (attribution kept); `Map` lucide icon aliased to `MapIcon` because the bare import shadows the global `Map` constructor in `global-search.tsx`
- **Confidence:** High

## [CHG-0014] Test runner: Vitest + RTL (unit) + Playwright (E2E) — closes KI-2
- **Date:** 2026-10-03 (UTC+7)
- **Type:** test
- **Scope/Context:** A / testing infrastructure
- **Task Ref:** user request + KI-2 + `docs/guides/HOW_TO_ADD_TESTS.md` §3–4
- **Why:** Boilerplate had zero test tooling (KI-2); every change relied on typecheck + lint + manual browser checks. A runner makes regressions catchable automatically (R6.7) and unblocks the CI chain rule "lint → typecheck → unit → build".
- **What Changed:**
  - **Deps (all dev, pinned exact):** `vitest@4.1.11`, `@vitejs/plugin-react@5.2.0`, `@testing-library/react@16.3.3`, `@testing-library/dom@10.4.2`, `@testing-library/jest-dom@7.0.1`, `jsdom@29.1.1`, `@playwright/test@1.63.0`
    - ⚠️ `@vitejs/plugin-react` deliberately at **v5**, NOT latest v6: v6 (rolldown-based) pulls `@rolldown/plugin-babel` → `@babel/core@^8`, conflicting with `@babel/core@7.x` required by shadcn CLI's pinned preset (ERESOLVE). v5 (babel-based) is compatible. Do not bump past v5 without re-checking this conflict.
  - `vitest.config.ts` — CREATE: jsdom env, globals on, `@` alias → repo root (matches tsconfig), excludes `e2e/**`
  - `vitest.setup.ts` — CREATE: `@testing-library/jest-dom/vitest` matchers + `/// <reference types="vitest/globals" />` so `tsc` knows the globals without polluting `compilerOptions.types`
  - `components/ui/button.test.tsx` — CREATE: smoke test (render, disabled, data-variant) proving the whole unit chain works
  - `playwright.config.ts` — CREATE: `e2e/` dir, `webServer` auto-boots `npm run dev` :3000, chromium+firefox+webkit locally / chromium-only in CI, trace on-first-retry
  - `e2e/home.spec.ts` — CREATE: 2 smoke tests (landing renders brand; footer link navigates to /dashboard)
  - `package.json` — EDIT: scripts `test`, `test:watch`, `test:e2e`, `test:e2e:ui`
  - `.gitignore` — EDIT: Playwright artifacts (`test-results/`, `playwright-report/`, `blob-report/`, `playwright/.cache`)
  - `.github/workflows/ci.yml` — EDIT: added "Unit tests (Vitest)" step (lint → typecheck → unit → build). E2E NOT in CI: needs browser install + dev server, slow/flaky; run locally via `npm run test:e2e`
- **DB / Infra Impact:** none
- **Breaking?:** no
- **Verification:** RUN: `npx vitest run` → 3 passed (button.test.tsx). RUN: `npx playwright install chromium` → ok. RUN: `npx playwright test --project=chromium` → 2 passed (webServer auto-start, 12.4s). RUN: `npx tsc --noEmit --incremental false` → clean. RUN: `npm run lint` → 0 errors, 10 warnings (all pre-existing unused-import warnings, none from this change).
- **Rollback Plan:** `git revert` the merge commit; optionally `npm uninstall` the 7 dev deps
- **Follow-ups:** add E2E to CI later if a deploy preview env exists; more unit tests for hooks (`use-mobile`) and composites (DatePicker/ImageField) when behavior coverage is needed
- **Assumptions Made:** colocated tests (`*.test.tsx` next to source) chosen over `/tests` dir — matches shadcn convention, recorded as ADR-0010; E2E stays local-only for now
- **Confidence:** High

## [CHG-0013] Rule: AI never PRs/merges into `main` during development — user-owned release gate
- **Date:** 2026-10-03 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / git protocol + agent configuration
- **Task Ref:** user request ("keep di dev dulu... selama development ini ngga perlu lakuin PR ke main, biar gw sendiri aja")
- **Why:** The user wants `dev` to remain the working branch during development, and the PR/merge into `main` (a release action, ADR-0007) to be executed by the user personally — the AI must never initiate or perform it, and shouldn't keep nudging about it either.
- **What Changed:**
  - `docs/RULES.md` — EDIT: R7.5 retitled "release action, owned by the user": during development the AI never performs, prepares for action, or prompts the PR/merge into `main`; AI works on `dev` (or feature branches → `dev`) and stops there. Replaced the outdated "local PR-equivalent fallback" wording (superseded — the user executes PRs themselves now)
  - `AGENTS.md` — EDIT: new Core Rule 0 "User-Owned Release Gate" (always-on baseline must carry this rule so every session sees it without loading deeper docs)
  - `docs/PROJECT_STATE.md` — EDIT: ADR-0009 added (refines ADR-0007: PR-only rule stands, executor is the user); Last Updated bumped
- **DB / Infra Impact:** none
- **Breaking?:** no (behavioral/docs only; no code touched)
- **Verification:** RUN: read-back of edited R7.5 / AGENTS.md rule 0 / ADR-0009 — wording consistent, no conflicting "AI does PR" text remains in those locations. NOT RUN: tsc/lint (docs-only change).
- **Rollback Plan:** `git revert` this commit
- **Follow-ups:** when the user later wants release automation, ADR-0009/R7.5 must be revised by an explicit user decision
- **Assumptions Made:** "selama development" = until the user explicitly says otherwise; pushing `dev` to `origin` remains AI-allowed (only `main` is gated)
- **Confidence:** High

## [CHG-0012] Consolidate agent instructions into AGENTS.md, drop duplicate clinerules file
- **Date:** 2026-10-03 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / documentation + agent configuration
- **Task Ref:** user request (tidy up after AGENTS.md consolidation)
- **Why:** The same role/persona/rules content existed in two places: `.clinerules/intructions/ilham-instruction.instructions.md` and `AGENTS.md`. Two sources of truth for agent behavior will drift. AGENTS.md is the always-on baseline (auto-loaded via `CLAUDE.md`), so it should be the single home.
- **What Changed:**
  - `AGENTS.md` — EDIT: appended Role & Persona, Core Rules & Constraints, Strict Context Boundaries, Junior-Mid Enablement & Output Standards (moved from the clinerules file), plus a new "Project Rules Loading Order" section defining when deeper docs (`AGENT_MASTER_SKILL.md`, `docs/RULES.md`, `docs/PROJECT_STATE.md`) may be read
  - `.clinerules/intructions/ilham-instruction.instructions.md` — DELETE: duplicate of the above (typo'd path `intructions/` also removed)
- **DB / Infra Impact:** none
- **Breaking?:** no (docs/config only; no code touched)
- **Verification:** RUN: `git diff --cached --stat` before commit — exactly 2 files (1 edit, 1 delete), content matches intended consolidation. NOT RUN: tsc/lint (docs-only change, no code affected).
- **Rollback Plan:** `git revert 7a6b269`
- **Follow-ups:** none
- **Assumptions Made:** `.clinerules/` had no other consumers; AGENTS.md is the canonical agent entry point per ADR-0003's docs-centralization spirit
- **Confidence:** High
- **Note:** commit `7a6b269` landed before this changelog entry existed (order inverted vs. protocol); logged here as the corrective record — see Drift Log

## [CHG-0011] Fix 3 lint errors from react-hooks v6 rules (CHG-0010 follow-up)
- **Date:** 2026-10-03 (UTC+7)
- **Type:** fix
- **Scope/Context:** A / lint compliance (CI-blocking — `npm run lint` is a CI step since CHG-0009)
- **Task Ref:** user report + TASK-0005 follow-up
- **Why:** After CHG-0010, `npm run lint` reports 3 errors from the new eslint-plugin-react-hooks v6 rules (`react-hooks/set-state-in-effect`, `react-hooks/use-memo`). These would fail CI. CHG-0010's "lint PASS" verification was wrong — the lint run during that session did not surface these errors (see Drift Log).
- **What Changed:**
  - `components/global-search.tsx` — EDIT: `useMemo(buildIndex, [])` → `useMemo(() => buildIndex(), [])` (rule requires inline function); `groupOrder` array moved to module scope (`GROUP_ORDER`) so the `groups` useMemo no longer has a missing dependency (fixes the `exhaustive-deps` warning too)
  - `hooks/use-mobile.ts` — EDIT: rewritten with `useSyncExternalStore` (subscribe to `matchMedia` change, snapshot `innerWidth < 768`, SSR snapshot `false`); removes the synchronous `setState` in effect body that `react-hooks/set-state-in-effect` flags. Behavior identical: `false` on server, correct value on client, live updates on resize
  - `components/ui/carousel.tsx` — EDIT: initial `onSelect(api)` sync deferred one frame via `requestAnimationFrame` (cancelled on cleanup) so the effect body has no synchronous setState; event subscriptions unchanged. Buttons may lag one frame on mount — imperceptible
- **DB / Infra Impact:** none
- **Breaking?:** no
- **Verification:** RUN: `npm run lint` → 0 errors 0 warnings (was 3 errors, 11 warnings); `npx tsc --noEmit` PASS; `npx tsc --noEmit --incremental false` PASS (fresh check, per Drift Log lesson on stale tsbuildinfo). NOT RUN: interactive carousel/mobile-sidebar browser check.
- **Rollback Plan:** `git revert` the commit
- **Follow-ups:** two of the three errors were in preset-generated files (`ui/carousel.tsx`, `hooks/use-mobile.ts`) — upstream shadcn/radix-rhea preset predates react-hooks v6; check for upstream fixes when updating the preset (ADR-0001 pin)
- **Assumptions Made:** one-frame deferred initial sync in carousel is acceptable; `useSyncExternalStore` server snapshot `false` matches previous `undefined → !!isMobile` behavior
- **Confidence:** High

## [CHG-0010] UI additions: DatePicker + ImageField composite components, global search (command palette)
- **Date:** 2026-10-03 (UTC+7)
- **Type:** feature
- **Scope/Context:** A / UI components + demo pages
- **Task Ref:** user request ("calendar interaktif ukuran standar buat input form/filter, form upload image, search bar global") + TASK-0005
- **Why:** Boilerplate lacked ready-to-use form inputs for dates and images, and had no global search across app data; user requested all three as new UI capabilities.
- **What Changed:**
  - `components/date-picker.tsx` — CREATE: `DatePicker` (popover + pinned `ui/calendar`, single select, closes on pick; standard size — not full-view) and `DateRangePicker` (range mode for filters); both accept `value`/`onChange`, reusable in any form or filter
  - `components/image-field.tsx` — CREATE: `ImageField` (click/drag-drop upload, client-side preview via data URL, remove button, MIME + size validation with toast feedback, accessible keyboard handling); registry has no file-upload (KI-1) so built manually
  - `components/global-search.tsx` — CREATE: `GlobalSearch` command palette (⌘K/Ctrl+K or header button); indexes users (shared mock data), pages, settings sections; results grouped Users/Settings/Pages; selection navigates with pre-applied params (`/users?q=…` filters the table, `/settings?tab=…` opens the tab). New sources plug in via `buildIndex()`
  - `lib/mock-data.ts` — CREATE: users mock data moved out of the users page to a shared module (single source of truth for table + search index)
  - `components/app-shell.tsx` — EDIT: header Search button (was a link to /users) replaced by `<GlobalSearch />`
  - `app/users/page.tsx` — EDIT: table reads `?q=` search param (wrapped in Suspense per Next.js useSearchParams requirement); data from `lib/mock-data.ts`
  - `app/settings/page.tsx` — EDIT: profile tab uses `ImageField` (avatar) + `DatePicker` (replaces inline full Calendar — form-appropriate popover size); preferences tab adds `DateRangePicker` (date-range filter demo); tab reads `?tab=` param (Suspense-wrapped)
- **DB / Infra Impact:** none (client-side only)
- **Breaking?:** no (demo pages only; components are additive)
- **Verification:** RUN: `npm run lint` PASS; `npx tsc --noEmit` PASS (fresh, non-incremental, incl. `.next/types`); `npm run build` — compiled + generated all 8 routes, BUT the type-check worker crashed with Windows exit code 3221225786 (0xC0000142 STATUS_DLL_INIT_FAILED — environment-level, see Drift Log 2026-10-03). Isolation proof: with `typescript.ignoreBuildErrors` temporarily enabled the full build (compile + static generation 8/8) PASSED, and `tsc --noEmit` passes — the failure is the Windows build worker, not the code. CI (Linux, CHG-0009) runs typecheck as a separate step before build. NOT RUN: interactive browser check of the palette/date pickers.
- **Rollback Plan:** `git revert` the commit; components are additive, pages revert to inline Calendar + local mock data
- **Follow-ups:** interactive browser smoke-test of ⌘K palette + pickers; index additional sources in `buildIndex()` as pages/data grow; when a DB/API layer lands, replace `lib/mock-data.ts` and move search to a server endpoint
- **Assumptions Made:** "ukuran standar" = popover-sized calendar (not a full-page view); image upload keeps client-side preview only (no upload endpoint exists — no backend installed, see PROJECT_STATE §4); search index over client-side mock data is acceptable for a boilerplate demo
- **Confidence:** High

## [CHG-0009] Add CI pipeline (GitHub Actions: lint + typecheck + build)
- **Date:** 2026-10-03 10:05 (UTC+7)
- **Type:** feature
- **Scope/Context:** A / CI infrastructure
- **Task Ref:** user request + PRD Roadmap item 5
- **Why:** Remote now exists (CHG-0008); PRD roadmap item 5 called for a CI pipeline (lint + typecheck + test). Test runner is not installed yet (KI-2), so the workflow covers lint + typecheck + build — the three verifications already used manually in every session.
- **What Changed:**
  - `.github/workflows/ci.yml` — CREATE: runs on push/PR to `main`+`dev`; Node 20 with npm cache; `npm ci` → `npm run lint` → `npm run typecheck` → `npm run build`; concurrency group cancels superseded runs per ref
  - `README.md` — EDIT: "not included" list no longer claims CI/CD is absent; links the workflow file
  - `docs/PRD.md` — EDIT: §4 Out of Scope narrowed to "CI/CD beyond the included workflow"
- **DB / Infra Impact:** GitHub Actions runs on push (public repo: free)
- **Breaking?:** no
- **Verification:** RUN (local, mirrors workflow steps): `npm run lint` PASS, `npx tsc --noEmit` PASS (was green in CHG-0007). NOT RUN: the workflow itself — it triggers on push of this commit; check the Actions tab on GitHub after push (assumption: local parity implies CI parity, both run the same scripts on Node 20).
- **Rollback Plan:** delete `.github/workflows/ci.yml`; revert README/PRD edits
- **Follow-ups:** add test jobs when a runner is installed (KI-2 → HOW_TO_ADD_TESTS.md); consider branch protection on `main` now that CI exists to gate PRs (still pending from CHG-0008)
- **Assumptions Made:** user's request means a plain workflow file (no secrets, no deploy steps); `npm ci` works because `package-lock.json` is committed
- **Confidence:** High

## [CHG-0008] Configure remote repository + push main/dev; docs sync (closes KI-3)

- **Date:** 2026-10-03 09:32 (UTC+7)
- **Type:** chore
- **Scope/Context:** A / git remote + documentation
- **Task Ref:** user request ("tambahin link remotenya") + TODO on Task Board
- **Why:** User added the remote on the host, but branches were never pushed and all docs still claimed "local-only / no remote" (KI-3) — protocol drift.
- **What Changed:**
  - Remote verified: `origin` → https://github.com/IlamHM/moyen-boilerplate.git (added by the user; not created in this session)
  - `git push -u origin main dev` — both branches pushed, upstream tracking set
  - `docs/PROJECT_STATE.md` — EDIT: KI-3 → RESOLVED; Task Board TODO → DONE; Current Branch + Last Updated + new Drift Log row
  - `docs/RULES.md` — EDIT: R7.4 (branch cleanup now includes remote deletion) + R7.5 (real PRs are default; local PR-equivalent fallback until branch protection is on)
  - `docs/guides/HOW_TO_DEPLOY.md` — EDIT: §1 "no remote" → remote configured; §2.1 steps simplified to `git push origin main dev`
  - `docs/guides/HOW_TO_ADD_FEATURES.md` — EDIT: `git pull` comment updated
  - `README.md` — EDIT: repo link added under the title
- **DB / Infra Impact:** none (git hosting only)
- **Breaking?:** no
- **Verification:** RUN: `git status -sb` → `## dev...origin/dev` (tracking set, in sync); `git branch -vv` → both `dev` and `main` track `origin/*`. Docs edits confirmed via diffs. No code touched.
- **Rollback Plan:** `git push origin --delete main dev` to remove remote branches; `git branch --unset-upstream` per branch; revert the docs commit
- **Follow-ups:** enable branch protection on `main` on GitHub (R7.5); define remote PR/review workflow; consider deleting remote branches post-merge per new R7.4 wording
- **Assumptions Made:** "link remotenya" = publish the existing local repo to the already-configured `origin` (remote URL existed in git config before this session); HTTPS remote as-is, no SSH switch requested
- **Confidence:** High

## [CHG-0007] Kitchen-sink pages smoke-test (HTTP-level) — closes CHG-0005 follow-up
- **Date:** 2026-10-03 09:30 (UTC+7)
- **Type:** test
- **Scope/Context:** A / demo pages
- **Task Ref:** follow-up from CHG-0005 (TASK-0004)
- **Why:** The only unverified item left from TASK-0004 was a manual visual smoke-test of the kitchen-sink pages.
- **What Changed:** no code changes. HTTP smoke-test executed against the running dev server (port 3000).
- **DB / Infra Impact:** none
- **Breaking?:** no
- **Verification:** RUN: PowerShell `Invoke-WebRequest` against `/`, `/dashboard`, `/users`, `/settings`, `/login` — all 200, no error markers (`Application error` / `Internal Server Error` / `__next_error__`), healthy SSR payload sizes (40–133 KB). Dev server log clean during all five renders. NOT RUN: client-side interaction checks (theme toggle, sidebar, charts post-hydration, form input) — requires a real browser session.
- **Rollback Plan:** n/a (no changes)
- **Follow-ups:** optional interactive browser pass of the five pages before treating UI foundation as fully verified
- **Assumptions Made:** an HTTP-level render check (status + error markers + payload) satisfies the "smoke-test" intent of the CHG-0005 follow-up; interactive checks logged as optional
- **Confidence:** High

- **Date:** 2026-10-03 09:18 (UTC+7)
- **Type:** chore
- **Scope/Context:** A / git hygiene + documentation
- **Task Ref:** user request (audit of merge feat/pages-kitchen-sink → dev)
- **Why:** Audit of the `feat/pages-kitchen-sink` → `dev` merge (2b6d072) found protocol gaps: R7.12 merge message lacked the TASK-ID reference, merged branches were never deleted (R7.4, pending follow-up from CHG-0005), and PROJECT_STATE.md was stale (Current Branch / Last Updated not updated post-merge).
- **What Changed:**
  - `feat/pages-kitchen-sink` (70b2315) and `feat/ui-foundation` (054ca51) — DELETED via `git branch -d` (both fully merged into `dev`; no commits lost)
  - `docs/PROJECT_STATE.md` — EDIT: Current Branch → `dev` (+merge ref); Last Updated bumped; 3 new Drift Log rows (merge message missing TASK-ID; branches not deleted; docs-vs-git date mismatch 2026-03-10 vs 2026-10-03)
  - This entry (CHG-0006) — corrective entry per the append-only rule; the merge commit message itself is NOT rewritten (R7.11 forbids history rewrite on `dev`)
- **DB / Infra Impact:** none
- **Breaking?:** no (docs + local branch deletion only)
- **Verification:** RUN: `git branch` → only `dev`, `main` remain; `git branch -d` reported both branches as merged. Docs edits confirmed via diff. No code touched (no typecheck needed).
- **Rollback Plan:** `git branch feat/pages-kitchen-sink 70b2315` and `git branch feat/ui-foundation 054ca51` restore the branches; revert the docs commit
- **Follow-ups:** future merges must pass an explicit `-m "merge: <branch> into dev (TASK-XXXX)"` message
- **Assumptions Made:** none — branch merge status verified with `git branch -d` (refuses unmerged branches) before deletion
- **Confidence:** High

## [CHG-0005] Kitchen-sink pages + migrate icon library from Phosphor to Lucide
- **Date:** 2026-03-10 08:30 (UTC+7)
- **Type:** feature
- **Scope/Context:** A / pages + UI components
- **Task Ref:** TASK-0004
- **Why:** The UI foundation needed a kitchen-sink showcase (follow-up from CHG-0003); Phosphor's main entry is client-only (`createContext`), which crashed Server Components — Lucide is RSC-safe and the shadcn default.
- **What Changed:**
  - `app/dashboard|login|settings|users/page.tsx` — CREATE kitchen-sink demo pages; `app/page.tsx` — EDIT (icon imports)
  - `components/app-shell.tsx` — CREATE shared app shell (sidebar nav, user menu, theme toggle)
  - Icon migration across 27 files: `@phosphor-icons/react` → `lucide-react` (Caret*→Chevron*, DotsThree→MoreHorizontal, MagnifyingGlass→Search, Gear→Settings, SidebarSimple→PanelLeft, Spinner→LoaderCircle, CheckCircle→CircleCheck, XCircle→CircleX, ShareFat→Share2, Trash→Trash2, MinusIcon→Minus); `app/settings/page.tsx` aliases `Calendar`→`CalendarIcon` (clash with `ui/calendar`)
  - `package.json` — +`lucide-react@^1.50.0`; `@phosphor-icons/react` removed
  - `components.json` — `iconLibrary`: `phosphor` → `lucide`
  - `docs/DESIGN.md`, `docs/PROJECT_STATE.md` (ADR-0008, TASK-0004, tanstack version drift fix), `README.md` — icon references updated
- **DB / Infra Impact:** none
- **Breaking?:** no (internal icon component names only; no external API)
- **Verification:** RUN: `npx tsc --noEmit` PASS; `npm run build` PASS (see TASK-0004 journal). Note: earlier `npm install` runs of lucide-react were interrupted mid-write, leaving a partial package on disk — resolved by a clean background reinstall before verifying.
- **Rollback Plan:** `git revert` TASK-0004 commit(s); reinstall `@phosphor-icons/react@^2.1.10` and revert icon names if full revert is needed
- **Follow-ups:** manual visual smoke-test of all pages in dev server; delete the merged feature branch per R7.4
- **Assumptions Made:** user's "optimasi catatan penting" = applying the three follow-up notes from the migration summary (components.json iconLibrary, docs alignment, RSC simplification — `app/page.tsx` was already server-safe, no `"use client"` to remove)
- **Confidence:** High

## [CHG-0004] Add Git & Commit Protocol to RULES.md (PR-only merges into main)
- **Date:** 2026-03-10 07:40 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / behavioral rules (RULES.md)
- **Task Ref:** user request (T1)
- **Why:** Commit and branching rules existed only implicitly (ADR-0004 + past practice); future AI sessions had no canonical convention. User additionally mandated: no merge into `main` without going through a PR.
- **What Changed:**
  - `docs/RULES.md` — CREATE new §8 Git & Commit Protocol (R7.1–R7.14: branch rules incl. R7.1 PR-only into `main`; commit format Conventional Commits + TASK/CHG refs; verified-unit commits; docs-ride-along; merge rules). Renumbered §8→9 (Code Output), §9→10 (Communication), §10→11 (Pre-Send Checklist); added git checklist item; fixed layout drift (§6.5 Task Journal Rules and R1.6–R1.8 were misplaced at file end — moved to correct sections)
  - `docs/PROJECT_STATE.md` — EDIT: ADR-0007 added; Last Updated; Drift Log row for the RULES.md layout drift
  - `docs/guides/HOW_TO_WRITE_DOCS.md` — EDIT: stale cross-ref RULES.md §9 → §10 (language rule)
- **DB / Infra Impact:** none
- **Breaking?:** no (docs only)
- **Verification:** RUN: section map check via `findstr /n "^## " docs\RULES.md` — §1..§11 sequential, no duplicates. Cross-ref search confirmed only §9→§10 needed updating (other refs: §3, §6.x, §7 unaffected). NOT RUN: typecheck/build (no code touched).
- **Rollback Plan:** `git revert` this commit on `dev`
- **Follow-ups:** when remote is configured (KI-3), enforce R7.1 with branch protection on the host + define remote PR/review workflow
- **Assumptions Made:** local-only repo means a "PR" for `main` is satisfied by a local PR-equivalent with recorded user approval (documented in R7.5); single-PR-per-release to main not mandated (R7.5 ties it to milestones via HOW_TO_DEPLOY)
- **Confidence:** High

## [CHG-0003] UI Foundation: full shadcn component set + Recharts + TanStack Table + sonner
- **Date:** 2026-03-10 07:10 (UTC+7)
- **Type:** feature
- **Scope/Context:** A / UI components
- **Task Ref:** TASK-0003
- **Why:** The boilerplate needs a complete reusable UI foundation (cards, charts, tables, modals, forms, icons, extra styles) before feature development starts. User approved the full set (±45+ components) referencing the my-erp component folder as scope guide.
- **What Changed:**
  - `components/ui/*` — CREATE × 52 via `shadcn add` from pinned preset `b27Gdmim` (card verified first; then accordion, alert, alert-dialog, aspect-ratio, avatar, badge, breadcrumb, calendar, carousel, chart, checkbox, collapsible, combobox, command, context-menu, dialog, drawer, dropdown-menu, empty, field, hover-card, input, input-group, input-otp, item, kbd, label, menubar, navigation-menu, pagination, popover, progress, radio-group, resizable, scroll-area, select, separator, sheet, sidebar, skeleton, slider, sonner, spinner, switch, table, tabs, textarea, toggle, toggle-group, tooltip; `button` skipped — already present/identical)
  - `hooks/use-mobile.ts` — CREATE (sidebar dependency)
  - `package.json` — dependencies added by CLI: `@base-ui/react`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `recharts@^3.8.0`, `sonner@^2.0.8`, `vaul`; manual: `@tanstack/react-table`
  - `pnpm-lock.yaml` — DELETE (ADR-0006: npm is the single package manager)
  - `app/globals.css` — EDIT: `scrollbar-gutter: stable` on html; new `scrollbar-thin` utility (WebKit + Firefox, theme-aware)
  - `app/layout.tsx` — EDIT: mount `TooltipProvider` (delayDuration 200) + sonner `Toaster` inside ThemeProvider
  - `docs/PROJECT_STATE.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md` — EDIT (stack table, ADR-0005/0006, KI-1 update, task board/journal, drift log, lockfile note, UI conventions)
- **DB / Infra Impact:** none
- **Breaking?:** no
- **Verification:** RUN: `npm run typecheck` PASS; `npm run build` PASS (compiled 14.9s, 4/4 static pages). Registry gap discovered: `data-table` and `form` NOT in radix-rhea registry (CLI error) — handled via TanStack + `field`/`item`.
- **Rollback Plan:** `git revert` TASK-0003 commit on `dev`; restore `pnpm-lock.yaml` from history if needed
- **Follow-ups:** kitchen-sink demo page; test runner (KI-2); manual `data-table` wrapper using TanStack when first needed
- **Assumptions Made:** user's "full set" choice includes form components; Phosphor remains the icon library (no new icon dep needed)
- **Confidence:** High

## [CHG-0002] Split AGENT_MASTER_SKILL.md into docs/ structure
- **Date:** 2026-03-10 05:30 (UTC+7)
- **Type:** docs
- **Scope/Context:** A / documentation
- **Task Ref:** TASK-0002
- **Why:** The single 667-line AGENT_MASTER_SKILL.md mixed behavioral rules, architecture targets, state protocols, and templates. Splitting into docs/ makes each concern maintainable; PROJECT_STATE and CHANGELOG_AI were also missing (protocol drift).
- **What Changed:**
  - `docs/PROJECT_STATE.md` — CREATE (initialized from template; filled with verified actual state)
  - `docs/CHANGELOG_AI.md` — CREATE (this file)
  - `docs/RULES.md` — CREATE (behavioral rules: core principles, RCA, state protocols, tiers, output protocol, checklist)
  - `docs/ARCHITECTURE.md` — CREATE (Context A rules + context detection + verified folder structure)
  - `docs/DESIGN.md` — CREATE (pinned shadcn preset, theme tokens, fonts)
  - `docs/PRD.md` — CREATE (product requirements for the boilerplate itself)
  - `docs/SCHEMA_DATABASE.md` — CREATE (honest "no DB yet" + template for future use)
  - `docs/guides/HOW_TO_ADD_FEATURES.md` — CREATE
  - `docs/guides/HOW_TO_MODIFY_APP.md` — CREATE
  - `docs/guides/HOW_TO_ADD_TESTS.md` — CREATE
  - `docs/guides/HOW_TO_DEPLOY.md` — CREATE
  - `docs/guides/HOW_TO_DEBUG.md` — CREATE
  - `docs/guides/HOW_TO_WRITE_DOCS.md` — CREATE
  - `docs/guides/CONTEXTS_B_C_D.md` — CREATE (full reference for Firebase/SPA contexts, for future refactoring)
  - `AGENT_MASTER_SKILL.md` — REWRITE (thin entry point pointing to docs/)
  - `README.md` — REWRITE (project readme + docs map)
- **DB / Infra Impact:** none
- **Breaking?:** no
- **Verification:** typecheck (`npx tsc --noEmit`) — no code touched, docs only. RUN: PASS (docs-only change; tsc previously green)
- **Rollback Plan:** `git revert` the docs commit; restore previous AGENT_MASTER_SKILL.md from git history
- **Follow-ups:** TODO: configure remote repository; TODO: add test runner
- **Assumptions Made:** none — all facts verified from repo files
- **Confidence:** High

## [CHG-0001] Move next-app/ contents to repo root and consolidate .gitignore (retroactive)
- **Date:** 2026-03-10 04:50 (UTC+7) — logged retroactively
- **Type:** chore
- **Scope/Context:** A / repository structure
- **Task Ref:** TASK-0001 (user request)
- **Why:** App lived in a nested `next-app/` folder while the repo root held only meta-docs; root-anchored ignores and tooling did not apply. Consolidating puts the app at the root (ADR-0002).
- **What Changed:**
  - Moved all of `next-app/*` (incl. `.git`) to repo root; removed empty `next-app/`
  - `.gitignore` — merged root + next-app versions; removed dead drizzle rule; removed unused yarn rules; added `!.env.example`, `Thumbs.db`
  - Renamed branch `master` → `main`; created `dev` from `main`
  - Reinstalled dependencies (`npm ci`, 671 packages)
- **DB / Infra Impact:** none
- **Breaking?:** no (repo had no consumers)
- **Verification:** RUN: `npx tsc --noEmit` PASS; `git status` clean after commit; `git check-ignore` confirmed node_modules/.env* ignored, package-lock.json tracked
- **Rollback Plan:** `git revert 84ec5de`
- **Follow-ups:** none
- **Assumptions Made:** keeping next-app's git history was desired (user confirmed direction)
- **Confidence:** High
