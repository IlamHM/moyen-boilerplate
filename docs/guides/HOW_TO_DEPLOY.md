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

## 5. Release Flow (branch model per ADR-0004)

```
dev (integration) ──merge──▶ main (stable) ──▶ deploy
```

1. `git checkout main && git merge dev`
2. Optional: tag a release — `git tag v0.1.0 && git push origin v0.1.0`
3. Vercel deploys `main` automatically; other hosts run the build step per their pipeline.

## 6. Rollback

- Vercel: "Deployments" → previous build → "Promote to Production".
- Self-hosted: redeploy previous git tag / Docker image.
- DB changes: migrations are forward-only (RULES R3.2) — plan a compensating migration, never edit data by hand.
