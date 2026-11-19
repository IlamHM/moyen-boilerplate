# HOW_TO_DEPLOY.md — Deployment Guide

## 1. Current State (honest)

**No hosting provider is connected.** The remote git repository IS configured
(`origin` → https://github.com/IlamHM/moyen-boilerplate.git, branches `main` + `dev` pushed),
and GitHub Actions CI exists at `.github/workflows/ci.yml`. There is no Vercel integration or
Firebase Hosting configuration; hosting remains a per-project decision. Firebase backend config
DOES exist (`firebase.json`, Firestore rules/indexes, and Storage rules), and nine required
Firebase env vars are documented in `.env.example` and validated by `lib/env.ts`.

## 2. Default Path: Vercel

Next.js (App Router) deploys to Vercel using the repo's empty `next.config.ts` defaults. Recommended default.

### 2.1 Steps (when ready)

1. Point `origin` at your fork and keep both branches pushed:
   ```bash
   git remote set-url origin <your-fork-url>
   git push -u origin main dev
   ```
2. In Vercel: "Add New Project" → import the fork. Framework preset auto-detects Next.js.
3. Set the Production Branch: `main` (builds from `main`; `dev` → Preview deployments).
4. Use **Node.js 20.x** (Next.js 16.3.6 requires Node **20.9.0 or newer**; CI also uses Node 20).
5. Confirm the build settings against `package.json`: Install Command **`npm install`**
   (not `npm ci`, per the CHG-0024 user mandate), Build Command **`npm run build`**.
   The committed `package-lock.json` is used by npm. Next 16 uses Turbopack for `next build`
   by default; no config flag is needed, and the current `next.config.ts` is intentionally empty.
6. Add exactly these nine required variables in Vercel (copy values from your own Firebase
   project; never commit them). `lib/env.ts` validates them when the Firebase client/admin
   initializers are first used:
   ```text
   NEXT_PUBLIC_FIREBASE_API_KEY
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
   NEXT_PUBLIC_FIREBASE_PROJECT_ID
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
   NEXT_PUBLIC_FIREBASE_APP_ID
   FIREBASE_PROJECT_ID
   FIREBASE_CLIENT_EMAIL
   FIREBASE_PRIVATE_KEY
   ```
   The six `NEXT_PUBLIC_*` values are public Web app config. The three `FIREBASE_*` values are
   server-only service-account credentials. Keep `FIREBASE_PRIVATE_KEY` as the full key with
   newlines escaped as `\n`, as documented in `.env.example`.
   **Never set `FIRESTORE_EMULATOR_HOST` or `FIREBASE_AUTH_EMULATOR_HOST` in Vercel** (any
   environment). They are optional local-only settings and would redirect SDK traffic to localhost.
7. Deploy. Vercel installs with `npm install`, then runs `npm run build` (`next build`).
8. Deploy the Firebase backend rules separately as described below; Vercel does not do this for you.

### 2.2 Firebase backend deployment

`firebase.json` wires `firestore.rules`, `firestore.indexes.json`, and `storage.rules`; it has
**no Hosting section**. After selecting your own Firebase project, deploy those resources with:

```bash
firebase deploy --project <your-project-id> --only firestore:rules,firestore:indexes,storage
```

The committed rules are default-deny templates. Review and test project-specific access rules
with the Emulator Suite before deployment; the current skeleton intentionally denies application
reads/writes. See `docs/guides/HOW_TO_FIREBASE.md` for local testing and `docs/SCHEMA_DATABASE.md`
for the per-project rules/index checklist.

### 2.3 Verification checklist

> **Static verification only:** checked against the repo at CHG-0032 on 2026-11-19. Live Vercel
> and Firebase deployment **NOT RUN** because no sandbox account was confirmed (risk R-3).
> `npx tsc --noEmit --incremental false`, `npm test`, and `npm run lint` passed locally. The
> production build path is `.github/workflows/ci.yml`: on pushes/PRs to `main`/`dev`, Ubuntu +
> Node 20 runs `npm install`, lint, typecheck, unit tests, then `npm run build`. A local
> `next build` was deliberately not run (KI-5); inspect a real CI run for build-result evidence.

- [ ] CI run for the deployed commit is green, including the Build step
- [ ] Vercel deployment completed with `npm install` + `npm run build` on Node 20.9+
- [ ] Production URL loads the homepage
- [ ] Theme toggle (and `d` hotkey) works; no hydration errors in console
- [ ] Fonts render (Instrument Sans / Geist Mono)
- [ ] No Firebase env validation errors in build/runtime logs
- [ ] Authenticated Firebase client and server-only Admin flows work with real project credentials
- [ ] Firestore/Storage rules behave as reviewed; emulator variables are absent in Vercel

## 3. Alternative Hosts (when Vercel is unsuitable)

| Host | Approach | Notes |
|---|---|---|
| Netlify | `@netlify/plugin-nextjs` | Verify current Next 16 support first |
| Self-hosted / VPS | `npm run build && npm start` (Node 20.9+) behind reverse proxy | Matches installed Next.js deployment docs; full control, you manage SSL/scaling |
| Docker | Add `output: "standalone"` to `next.config.ts`, then create a Dockerfile | Key verified in Next 16.3.6; current config is empty and no Dockerfile exists |

> ⚠️ UNVERIFIED: adapter/plugin compatibility statements for Next.js 16 on non-Vercel hosts — check official docs at deploy time (R1.1).

## 4. Environment Variables & Secrets

- `.env*` files are git-ignored except `.env.example` (verified in `.gitignore`).
- `.env.example` exists and lists all nine required vars plus the two optional local emulator vars;
  keep it synchronized with `lib/env.ts` (names and placeholders only).
- Secrets only via the hosting provider's env UI or a secrets manager — never in the repo.
- Client-exposed vars (Next.js `NEXT_PUBLIC_*`) are public by design — never put secrets there.
- The current Firebase-only branch has no Prisma config or `DATABASE_URL`; do not add either to Vercel.

## 5. Release Flow (template model, RULES §8.4 / R7.15–R7.19)

```
dev (integration, living docs) ──release/vX.Y.Z-template──▶ PR ──▶ main (clean template) ──▶ clone / deploy
```

1. After a milestone is merged into `dev`, the AI prompts the user to start release prep (R7.15); the user decides.
2. Cut a fresh branch: `git checkout dev && git checkout -b release/vX.Y.Z-template`.
3. Run the template cleanup checklist on the release branch (RULES R7.17 steps 1–4: gitignore + untrack local-only AI logs, reset PROJECT_STATE to empty template, docs de-branding sweep).
4. Fresh-clone install smoke test (RULES R7.17 step 5): clone the release branch into a temp dir, run `npm install` + `npx tsc --noEmit` in the clone (detached on this host per KI-7) — proves the template installs and typechecks from zero; then delete the temp clone.
5. Commit + push, then **the user** opens the PR: `gh pr create --base main --head release/vX.Y.Z-template` (R7.19 — the AI never executes it).
6. Watch CI on the PR; merge; delete the release branch. Tag optionally: `git tag vX.Y.Z && git push origin vX.Y.Z`.
7. `main` is a one-way export (R7.18) — never merged back into `dev`. Once a fork's Vercel integration is configured, it deploys `main` automatically; other hosts run the build step per their pipeline.

## 6. Rollback

- Vercel: "Deployments" → previous build → "Promote to Production".
- Self-hosted: redeploy previous git tag / Docker image.
- Firestore/Storage rules and indexes: redeploy the previous reviewed versions from git.
- Data changes: use forward-only, re-runnable migrations and plan a compensating migration
  (RULES R3.2); never edit production data by hand. No migration runner is shipped in this repo.
