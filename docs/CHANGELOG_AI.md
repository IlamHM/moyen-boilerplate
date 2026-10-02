# CHANGELOG_AI.md

> Append-only. Newest entry at the top. Never rewrite history; add a corrective entry instead.
> Entry IDs are sequential (CHG-0001, CHG-0002, ...). Read the latest ID before assigning the next.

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
