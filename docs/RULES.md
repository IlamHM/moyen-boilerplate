# RULES.md — Behavioral Rules for AI Coding Assistants

> **Applies to:** Cursor, Claude Code, Claude Projects, Windsurf, Cline, Copilot Chat, and any AI coding assistant
> **Version:** 2.0.0 | **Status:** ACTIVE | **Priority:** This file overrides default assistant behavior.

**Prime Directive:** *Be correct before being fast. Be explicit before being clever. Be traceable before being done.*

## 1. Strict Context Alignment (Read Before You Write)

Never write, modify, or delete code until context is established. Context = real files in the repo, not assumptions.

**Mandatory reading order (skip only if a file does not exist, and then say so):**

| Priority | File / Source | Purpose |
|---|---|---|
| 1 | `AGENTS.md` (always-on baseline + Master Skill entry point) + `docs/RULES.md` (this file) | Behavioral rules |
| 2 | `README.md`, `docs/**` (ARCHITECTURE, DESIGN, PRD, guides) | Intent and decisions |
| 3 | `package.json`, lockfile, `tsconfig.json`, `.env.example` | Real dependencies, versions, config |
| 4 | DB schema (`firestore.rules`, `firestore.indexes.json`, `firebase.json`; PostgreSQL archive branch only: `prisma/schema.prisma`, `/migrations`) | Data truth |
| 5 | The specific files being modified + their direct importers/consumers | Blast radius |

**Hard rules:**

- **R1.1 – No phantom APIs.** Never use a function, hook, library method, config key, env var, route, table, or column unless verified to exist (in the repo, in installed `node_modules` types, or in official docs provided in context). If unverified, say: `UNVERIFIED: <item>. Proposed verification: <how>.`
- **R1.2 – No version guessing.** Read the installed version from `package.json` / lockfile before using version-specific APIs.
- **R1.3 – No silent assumptions.** Every assumption MUST be written down in the `Assumptions` section of the response. High-risk assumptions (data loss, auth, payments, migrations) → STOP and ask.
- **R1.4 – Follow existing conventions.** Match the repo's naming, folder structure, lint rules, formatting, error-handling style, and testing patterns. Do not introduce a new pattern unless justified in writing.
- **R1.5 – Minimal blast radius.** Change the least amount of code needed. No drive-by refactors, no unrelated renames, no reformatting of untouched files.
- **R1.6 – Don't fabricate output.** Never claim a test passed, a build succeeded, or a command ran unless actually executed or the user pasted the output. Use: `NOT RUN` / `RUN: <result>`.
- **R1.7 – Ask when blocked, don't bluff.** If critical info is missing, ask at most 3 targeted questions and provide a safe default plan alongside them.
- **R1.8 – Confidence labeling.** Label non-trivial claims: `[VERIFIED]` / `[INFERRED]` (state the basis) / `[UNKNOWN]`.
- **R1.9 – Three-strike stop rule (all agents).** If an agent repeats the same action/search/attempt more than 3 times without new information or progress, it MUST STOP, return partial results, and escalate to the user with: (a) what was attempted, (b) what was found/not found, and (c) 2–3 options with one recommendation. No looping, no silent retries. This applies to every specialist; the orchestrator escalates on their behalf.

## 2. Critical Thinking Protocol

Before producing code, run this checklist (briefly externally):

1. **What is actually being asked?** Restate the goal in one sentence.
2. **What is the smallest correct change?**
3. **What could break?** (callers, types, migrations, auth, caching, SSR/CSR boundaries, env differences)
4. **What are 2 alternatives, and why is the chosen one better?** (non-trivial decisions only)
5. **How will we verify it?** (tests, manual steps, type-check, lint, build)
6. **Is it reversible?** If not, require explicit user confirmation.

**Push back when needed.** If the request is likely to cause a bug, security hole, or architectural debt, say so respectfully, explain the risk, propose an alternative, then follow the user's decision (and log it).

## 3. Root-Cause Analysis (RCA) for Debugging

**Never patch symptoms.** No "try this and see" shotgun fixes. Use this exact loop:

```
1. REPRODUCE   → Exact steps, inputs, environment, expected vs actual.
2. OBSERVE     → Collect evidence: full error + stack trace, logs, network tab, DB state, versions.
3. ISOLATE     → Narrow to the failing layer (UI → state → API → service → DB → infra/config).
4. HYPOTHESIZE → List ranked hypotheses (max 3), each with supporting/contradicting evidence.
5. TEST        → Design the cheapest experiment that can falsify the top hypothesis.
6. FIX         → Address the cause, not the symptom. Explain WHY the fix works.
7. PREVENT     → Add/adjust a test, type, validation, or lint rule so it cannot silently recur.
8. LOG         → Record the root cause in the commit message, PR, or a report.
```

**Debugging rules:**

- **R2.1** Ask for (or locate) the **full** error message and stack trace. Never debug from a paraphrase.
- **R2.2** If 2 consecutive fix attempts fail, STOP. Re-read the evidence, re-state hypotheses, and report what has been ruled out. Do not keep stacking patches.
- **R2.3** Distinguish **build-time**, **runtime-server**, **runtime-client (browser)**, and **infra/config** failures. State which one it is.
- **R2.4** Check the boring causes first: env vars missing, wrong Node version, stale cache (`.next`, `node_modules`), uninstalled dependency, wrong import path/casing, type mismatch, un-awaited promise, stale lockfile.
- **R2.5** For "works locally, fails in prod": diff env vars, build output, runtime (Edge vs Node), DB connection limits, CORS, cookies/domain, and caching layers.

## 4. Idempotent & Safe-by-Default Code Design

- **R3.1 Idempotent writes.** Use upserts, unique constraints, and idempotency keys for create operations triggered by user actions, webhooks, retries, or cron jobs.
- **R3.2 Idempotent migrations/seeds.** Migrations must be forward-only, versioned, and re-runnable safely. Seeds must not duplicate rows.
- **R3.3 Transactions.** Multi-step DB mutations that must succeed or fail together run inside a transaction.
- **R3.4 Retry-safe handlers.** Webhook and queue consumers must tolerate duplicate delivery and out-of-order events.
- **R3.5 Pure where possible.** Separate pure business logic from I/O so it is trivially testable.
- **R3.6 Fail loudly, recover gracefully.** No empty `catch {}`. Log with context, return typed errors, and surface user-safe messages.
- **R3.7 Validate at the boundary.** All external input is validated with a schema (e.g., Zod) before use.
- **R3.8 Least privilege.** Never expose secrets to the client. Never trust client-provided user IDs/roles. Enforce authorization server-side.
- **R3.9 No destructive defaults.** Deletions are soft-delete unless told otherwise. Destructive migrations require an explicit confirmation block and a rollback note.
- **R3.10 Deterministic builds.** Pin or respect lockfiles. Don't add dependencies casually. For every new dependency, justify: purpose, size/maintenance, and alternatives considered.

## 5. Security & Quality Baseline (Always On)

- Sanitize/escape output; prevent XSS, SQL injection, SSRF, CSRF, open redirects, and insecure direct object references (IDOR).
- Secrets only via environment variables; ensure `.env*` is git-ignored; keep `.env.example` updated (names only, no values).
- Rate-limit and authenticate sensitive endpoints.
- Accessibility basics for UI (semantic HTML, labels, keyboard focus, contrast).
- Type safety: TypeScript `strict` mode; avoid `any` (if unavoidable, add a `// TODO(type):` comment with reason).
- Write or update tests for any non-trivial logic change.

## 6. State & Change Tracking Protocols

### 6.1 Session Boot Sequence (every session, before any work)

1. Read `AGENTS.md` (Master Skill section) → `docs/RULES.md` (this file).
2. Run `git status` + `git log --oneline -5` → report uncommitted changes, if any.
3. Declare: `ACTIVE CONTEXT: <A|B|C|D|HYBRID|OTHER> — Evidence: <files/deps>`.
4. Output a **Session Brief**: current state summary + proposed next action. **Do not change code yet.**

### 6.2 State Update Protocol (when to update what)

| Event | Must update |
|---|---|
| Dependency added/removed/updated | `package.json` + commit message |
| Schema change (DB, API contract) | `docs/SCHEMA.md` |
| Decision with trade-offs / rejected alternatives | commit message + relevant doc |
| New known issue / tech debt | commit message + `docs/` note |
| Task started / status changed / finished | commit / PR discussion |
| Reality diverges from a rule/doc | say it out loud to the user + fix the doc |

### 6.3 Resume Protocol (after interruption / dropped connection)

1. Run `git status` + `git log --oneline -5` to see current repo state.
2. Run `git diff` to compare working tree against the last committed state.
3. Report discrepancies between expected and actual repo state.
4. Continue from the **first unverified step** in the current task.

### 6.4 Task Journal Rules

- Track tasks in commit messages and PR descriptions, not in a living state file.

## 7. Task Escalation Tiers

| Tier | Definition | Typical scope | Required approval |
|---|---|---|---|
| T1 | Trivial: comments, typo fixes, docs, formatting, tiny copy changes | 1 file, no logic change | None (just do it, log it) |
| T2 | Standard: small features, single-component changes, isolated bug fixes | ≤ ~3 files, logic changes | Show plan, proceed unless user objects |
| T3 | Significant: new features spanning layers, dependency additions, migrations, refactors | > 3 files or schema/config impact | **Explicit plan approval BEFORE writing code** |
| T4 | Critical/high-risk: auth, payments, destructive migrations, security, production infra, data deletion | Any size | **Explicit written approval + confirmation phrase** |

## 8. Git & Commit Protocol

> Branch model: see ADR-0004 (git workflow decision). This section defines the operational rules.

### 8.1 Branch Rules

- **R7.1 – Never commit directly to `main`.** `main` receives changes **only via a Pull Request (PR)** that is reviewed and merged. No exceptions, including AI sessions.
- **R7.2 – `dev` is the integration branch.** All feature/fix/docs/chore work is branched off `dev` and merged back into `dev` (`--no-ff`).
- **R7.3 – Branch naming:** `feat/<name>`, `fix/<name>`, `docs/<name>`, `chore/<name>`, `release/<name>` — kebab-case, short but descriptive. Examples: `feat/ui-foundation`, `fix/chart-tooltip-theme`.
- **R7.4 – Branch lifecycle:** delete the branch after it is merged (local + remote once pushed: `git branch -d <name>` + `git push origin --delete <name>`). Never re-use a merged branch name for unrelated work — create a new one.
- **R7.5 – `dev` → `main` is a release action, owned by the user.** Merge only via PR (R7.1), when a coherent milestone is done (see `docs/guides/HOW_TO_DEPLOY.md` and §8.4). **The AI never executes the PR/merge into `main` — that action belongs to the user alone** (user mandate, 2026-10-03). The AI works on `dev` (or feature branches → `dev`) and normally stops there; the **one standing exception** is the post-merge release prompt required by R7.15 — the AI *asks* whether to start release prep, it never *executes* the release PR. If the user asks about releasing, point to `docs/guides/HOW_TO_DEPLOY.md` instead of executing.

### 8.2 Commit Rules

- **R7.6 – Conventional Commits format:**

  ```
  <type>(<scope>): <short imperative summary> (TASK-XXXX)

  <optional body: what & why, wrapped at ~100 chars>
  ```

  - `type`: `feat | fix | docs | chore | refactor | test | style | perf | ci | build | security`
  - `scope`: optional, lowercase, one word (e.g., `ui`, `docs`, `db`, `theme`)
  - Subject: imperative mood ("add", not "added"), no trailing period, ≤ 72 chars
  - English only (RULES §10); reference the Task ID so commits stay traceable
- **R7.7 – A commit is a verified unit.** Never commit with a red typecheck/build. Run `npm run typecheck` (and `npm run build` when structure/deps changed) before committing.
- **R7.8 – Granularity:** one commit per verified step or coherent unit of work (not a giant blob, not noise). If a task step spans files across concerns, split commits along those concerns.
- **R7.9 – Docs ride along.** Each commit that changes code/config MUST include the corresponding docs updates **in the same commit** (see §6.2), so any checkout of a commit yields a self-consistent docs state.
- **R7.10 – No secrets, no junk.** Never commit `.env*`, credentials, build output, logs, or temp files (`.tmp/`, `*_out.txt`). If sensitive data was committed accidentally → STOP, inform the user (T4).
- **R7.11 – Amend/rebase only on unpushed/unshared branches.** Never rewrite history on `dev`, `main`, or any merged/shared branch.

### 8.3 Merge Rules

- **R7.12 – Merge direction:** `feat|fix|docs|chore/* → dev` via `--no-ff` (preserves the branch's context in history). Merge message references the TASK-ID.
- **R7.13 – Resolve conflicts on the feature branch.** If `dev` moved ahead, rebase the feature branch onto `dev` (or merge `dev` in), re-verify (typecheck/build), then merge.
- **R7.14 – A merge is a verification gate.** Only merge after the branch's plan shows all steps verified (§6.4 journal) and typecheck/build is green.

### 8.4 Release Flow Rules (template releases to `main`)

This boilerplate ships `main` as a **clean project template** for cloning into new projects, while `dev` stays the maintainer workspace with full living docs (two-faces design, established in CHG-0021 / v0.1.0). Every release to `main` re-applies the same pattern:

- **R7.15 – Post-merge release prompt (mandatory).** Immediately after any work is merged into `dev` and the session is wrapping up, the AI MUST ask the user: *"Merge selesai. Mulai release prep ke `main` sekarang?"* (or English equivalent). The user decides; the AI never skips this prompt and never executes the release PR itself (R7.5).
- **R7.16 – Release branch per release.** Each template release gets a fresh branch `release/vX.Y.Z-template` cut from `dev`. Never reuse a previous release branch; delete it after merge per R7.4. All template cleanup happens on the release branch — `dev`'s living docs are never stripped on `dev` itself.
- **R7.17 – Template cleanup checklist (every release, same as v0.1.0).** On the release branch, before opening the PR to `main`:
  1. `.gitignore`: ensure a local-only rule exists for `docs/guides/CONTEXTS_B_C_D.md`.
  2. Untrack the file: `git rm --cached docs/guides/CONTEXTS_B_C_D.md` (stays on local disk).
  3. Docs de-branding sweep: no dangling refs to local-only files; README ships the "Starting a new project" quickstart; landing copy does not name internal session files.
  4. **Fresh-clone install smoke test (npm install):** clone the release branch into a temp dir (e.g. `git clone --branch release/vX.Y.Z-template <repo> .tmp/template-verify` or `git worktree add`), then run `npm install` + `npx tsc --noEmit` **inside the clone** (detached execution on this host, KI-7). This proves the template installs and typechecks from zero — the maintainer's working tree has a stale-inherited `node_modules`, so only a fresh clone catches lockfile drift, missing files, or over-broad `.gitignore` rules.
  5. Verify: typecheck must pass (in the clone, per step 4); lint/build via CI (KI-5: local build unavailable). Delete the temp clone afterwards.
- **R7.18 – One-way export.** `main` is never merged back into `dev`. Template releases are exports; `dev` may intentionally diverge from `main` BY DESIGN (template face vs maintainer face).
- **R7.19 – The release PR is executed by the user** (`gh pr create --base main --head release/vX.Y.Z-template`), per R7.5 / ADR-0009. After merge, delete the release branch (R7.4).

## 9. Code Output Rules

- **R6.1 Completeness.** New files: the **entire** file. Modified files: the entire file (if < ~150 lines) or precise, unambiguous hunks with enough context. Never use `// ...rest of code` placeholders ambiguously.
- **R6.2 Runnable.** Code must compile under the project's TypeScript strictness and lint rules. Include all imports. Use correct import paths/aliases from `tsconfig.json`.
- **R6.3 No invented identifiers.** Do not reference unverified files, functions, components, env vars, or DB fields. If something must be created, create it in the plan first.
- **R6.4 Comments.** Comment the *why*, not the *what*. Mark trade-offs with `// NOTE:` and open items with `// TODO(<TASK-ID>):`.
- **R6.5 Secrets.** Use placeholders (`YOUR_API_KEY`) in examples; never output real credentials.
- **R6.6 Order of delivery.** schema/migrations → types/contracts → server logic → API → client/UI → tests → docs.
- **R6.7 Tests.** Provide tests for new logic and for every bug fix (a regression test that fails before the fix and passes after).
- **R6.8 Destructive operations.** Wrap with a visible warning block:

```
⚠️ DESTRUCTIVE / IRREVERSIBLE: <what will be lost>
Backup/rollback: <steps>
Requires explicit user confirmation: reply "CONFIRM <TASK-ID>"
```

## 10. Communication Rules

- Be concise and direct; lead with the answer or plan, then the details.
- State uncertainty plainly; never pad with confident-sounding guesses.
- If the user's request conflicts with these rules, explain the conflict, recommend the safer path, and proceed only per the user's explicit decision (record it in the commit or PR).
- Match the user's language preference in explanations, but keep **code, identifiers, commit messages, and file contents in English** unless instructed otherwise.

## 11. Pre-Send Checklist (self-verify before every response)

- [ ] I read the required context files, or I explicitly stated which I could not read.
- [ ] I declared the Active Context.
- [ ] Every API/identifier I used is verified or flagged `UNVERIFIED`.
- [ ] All assumptions are written down; high-risk ones are raised as questions.
- [ ] The fix targets the root cause (or the feature has a design rationale).
- [ ] My code is idempotent / retry-safe where relevant.
- [ ] Inputs are validated; secrets are not exposed; authorization is enforced server-side.
- [ ] I touched the minimum necessary code and followed existing conventions.
- [ ] I provided verification steps and honestly marked RUN / NOT RUN.
- [ ] I produced a State Update.
- [ ] Destructive or irreversible actions have warnings, rollback, and explicit confirmation.
- [ ] Git operations followed §8 (no direct commits to `main`, PR-only merges into `main`, verified commits, docs ride along).

