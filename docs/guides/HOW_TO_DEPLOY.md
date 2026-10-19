# HOW_TO_DEPLOY.md — Deployment Guide

## 1. Current State (honest)

**This boilerplate has no deployment configuration.** The remote git repository IS configured
(`origin` → https://github.com/IlamHM/moyen-boilerplate.git, branches `main` + `dev` pushed),
but there is no CI/CD pipeline, no hosting provider integration, and no env vars to configure.
Deployment is per-project, decided when a project built on this boilerplate ships.

## 2. Default Path: Vercel

Next.js (App Router) deploys to Vercel with zero config. Recommended default.

### 2.1 Steps (when ready)

1. Remote is already configured (`origin` → https://github.com/IlamHM/moyen-boilerplate.git). Keep branches pushed:
   ```bash
   git push origin main dev
   ```
2. In Vercel: "Add New Project" → import the repo. Framework preset auto-detects Next.js.
3. Set the Production Branch: `main` (builds from `main`; `dev` → Preview deployments).
4. Configure Environment Variables in the Vercel dashboard (names only — mirror `.env.example`; never commit values).
5. Deploy. First build runs `npm run build`.

### 2.2 Verification checklist

- [ ] Production URL loads the homepage
- [ ] Theme toggle (and `d` hotkey) works; no hydration errors in console
- [ ] Fonts render (Instrument Sans / Geist Mono)
- [ ] No env-var warnings in build logs

## 3. Alternative Hosts (when Vercel is unsuitable)

| Host | Approach | Notes |
|---|---|---|
| Netlify | `@netlify/plugin-nextjs` | Verify current Next 16 support first |
| Self-hosted / VPS | `npm run build && npm start` (Node 20+) behind reverse proxy | Full control; you manage SSL, scaling |
| Docker | `output: "standalone"` in `next.config`, then Dockerfile | Verify the config key exists for installed Next version before use |

> ⚠️ UNVERIFIED: adapter/plugin compatibility statements for Next.js 16 on non-Vercel hosts — check official docs at deploy time (R1.1).

## 4. Environment Variables & Secrets

- `.env*` files are git-ignored (verified in `.gitignore`).
- `.env.example` must list every var name the app reads (create it when the first env var appears — KI-4).
- Secrets only via the hosting provider's env UI or a secrets manager — never in the repo.
- Client-exposed vars (Next.js `NEXT_PUBLIC_*`) are public by design — never put secrets there.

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
7. `main` is a one-way export (R7.18) — never merged back into `dev`. Vercel deploys `main` automatically; other hosts run the build step per their pipeline.

## 6. Rollback

- Vercel: "Deployments" → previous build → "Promote to Production".
- Self-hosted: redeploy previous git tag / Docker image.
- DB changes: migrations are forward-only (RULES R3.2) — plan a compensating migration, never edit data by hand.
